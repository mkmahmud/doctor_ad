import type { PipelineStage } from 'mongoose';

import { Doctor } from '../models/doctor.model';
import { Patient } from '../models/patient.model';
import { buildBuckets, toBucketKey, truncateUtc } from '../utils/timeSeries';
import type { DashboardStatsQuery, TimeInterval } from '../validators/dashboard.validator';

const DEFAULT_RANGE_DAYS = 30;

export interface DashboardTotals {
  doctors: number;
  patients: number;
  averagePatientsPerDoctor: number;
  doctorsWithoutPatients: number;
}

export interface PatientsPerDoctor {
  doctorId: string;
  doctorName: string;
  specialization: string;
  patientCount: number;
}

export interface RegistrationBucket {
  date: string;
  patients: number;
  doctors: number;
}

export interface DashboardStats {
  range: { from: string; to: string; interval: TimeInterval };
  totals: DashboardTotals;
  patientsPerDoctor: PatientsPerDoctor[];
  registrationsOverTime: RegistrationBucket[];
}

interface PerDoctorFacet {
  top: PatientsPerDoctor[];
  summary: { doctorsWithPatients: number }[];
}

interface BucketRow {
  date: Date;
  count: number;
}

/**
 * One pass over `patients` produces both outputs: the top-N chart rows and the
 * number of doctors who have any patients at all.
 *
 * Stage order matters. `$group` collapses the collection to one row per doctor
 * first, then `$sort`/`$limit` cut it to the chart size, and only then does
 * `$lookup` join doctor names — so the join runs against N rows instead of
 * every patient document. Reversing those stages is the usual way this query
 * gets slow.
 */
/**
 * Forces the `$group` onto the doctor index. `doctorId` is the only field the
 * grouping reads, and it is the index's leading key, so the scan is covered —
 * it walks index keys and never fetches a patient document. Without the hint
 * the planner picks a COLLSCAN and loads every document to read one field;
 * measured with .explain(), the hint takes documents examined from N to 0.
 *
 * The tradeoff is that a hint names an index explicitly, so dropping or
 * renaming `doctorId_1_createdAt_-1__id_-1` makes this query fail rather than
 * quietly fall back.
 */
const PER_DOCTOR_HINT = { doctorId: 1, createdAt: -1, _id: -1 } as const;

const perDoctorPipeline = (limit: number): PipelineStage[] => [
  { $group: { _id: '$doctorId', patientCount: { $sum: 1 } } },
  {
    $facet: {
      top: [
        // `_id` breaks ties so equal counts keep a stable order between calls.
        { $sort: { patientCount: -1, _id: 1 } },
        { $limit: limit },
        {
          $lookup: {
            from: 'doctors',
            localField: '_id',
            foreignField: '_id',
            as: 'doctor',
            pipeline: [{ $project: { name: 1, specialization: 1 } }],
          },
        },
        { $unwind: '$doctor' },
        {
          $project: {
            _id: 0,
            doctorId: { $toString: '$_id' },
            doctorName: '$doctor.name',
            specialization: '$doctor.specialization',
            patientCount: 1,
          },
        },
      ],
      summary: [{ $count: 'doctorsWithPatients' }],
    },
  },
];

/**
 * `$match` on the indexed `createdAt` leads, so only the requested window is
 * scanned rather than the whole collection.
 */
const overTimePipeline = (from: Date, to: Date, interval: TimeInterval): PipelineStage[] => [
  { $match: { createdAt: { $gte: from, $lte: to } } },
  {
    $group: {
      _id: { $dateTrunc: { date: '$createdAt', unit: interval } },
      count: { $sum: 1 },
    },
  },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, date: '$_id', count: 1 } },
];

const resolveRange = (query: DashboardStatsQuery): { from: Date; to: Date } => {
  const to = query.to ?? new Date();
  const from =
    query.from ?? new Date(to.getTime() - DEFAULT_RANGE_DAYS * 24 * 60 * 60 * 1000);

  return { from, to };
};

export const getDashboardStats = async (
  query: DashboardStatsQuery,
): Promise<DashboardStats> => {
  const { from, to } = resolveRange(query);
  const { interval } = query;

  // Five independent reads, so they run concurrently rather than stacking
  // their latencies.
  const [totalDoctors, totalPatients, perDoctor, patientBuckets, doctorBuckets] =
    await Promise.all([
      Doctor.countDocuments({}),
      Patient.countDocuments({}),
      Patient.aggregate<PerDoctorFacet>(perDoctorPipeline(query.topDoctors)).hint(
        PER_DOCTOR_HINT,
      ),
      Patient.aggregate<BucketRow>(overTimePipeline(from, to, interval)),
      Doctor.aggregate<BucketRow>(overTimePipeline(from, to, interval)),
    ]);

  const facet = perDoctor[0] ?? { top: [], summary: [] };
  const doctorsWithPatients = facet.summary[0]?.doctorsWithPatients ?? 0;

  const patientsByBucket = new Map(patientBuckets.map((b) => [toBucketKey(b.date), b.count]));
  const doctorsByBucket = new Map(doctorBuckets.map((b) => [toBucketKey(b.date), b.count]));

  const registrationsOverTime = buildBuckets(from, to, interval).map((bucket) => {
    const key = toBucketKey(bucket);

    return {
      date: key,
      patients: patientsByBucket.get(key) ?? 0,
      doctors: doctorsByBucket.get(key) ?? 0,
    };
  });

  return {
    range: {
      from: truncateUtc(from, interval).toISOString(),
      to: to.toISOString(),
      interval,
    },
    totals: {
      doctors: totalDoctors,
      patients: totalPatients,
      averagePatientsPerDoctor:
        totalDoctors === 0 ? 0 : Math.round((totalPatients / totalDoctors) * 10) / 10,
      doctorsWithoutPatients: Math.max(totalDoctors - doctorsWithPatients, 0),
    },
    patientsPerDoctor: facet.top,
    registrationsOverTime,
  };
};
