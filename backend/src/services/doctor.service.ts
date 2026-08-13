import type { FilterQuery } from 'mongoose';

import { Doctor, type IDoctor } from '../models/doctor.model';
import { Patient, type IPatient } from '../models/patient.model';
import { PATIENT_SEARCH_FIELDS } from './patient.service';
import { ApiError } from '../utils/ApiError';
import { buildDateRange, buildPagination, buildSearchFilter, buildSort } from '../utils/query';
import type { PaginatedResult } from '../types/common';
import type { CreateDoctorInput, ListDoctorsQuery, UpdateDoctorInput } from '../validators/doctor.validator';
import type { CreatePatientInput, DoctorPatientsQuery } from '../validators/patient.validator';

/** `?search=` matches part of a name or specialization, as it is typed. */
const DOCTOR_SEARCH_FIELDS = ['name', 'specialization'] as const;

const buildDoctorFilter = (query: ListDoctorsQuery): FilterQuery<IDoctor> => {
  const filter: FilterQuery<IDoctor> = {};

  const search = buildSearchFilter(query.search, DOCTOR_SEARCH_FIELDS);
  if (search) Object.assign(filter, search);

  if (query.specialization) filter.specialization = query.specialization;
  if (query.hospital) filter.hospital = query.hospital;

  const createdAt = buildDateRange(query.from, query.to);
  if (createdAt) filter.createdAt = createdAt;

  return filter;
};

/**
 * The page and the count run concurrently — they are independent reads, so
 * awaiting them in sequence would double the latency for no reason.
 *
 * `.lean()` skips Mongoose document hydration. Nothing downstream calls a
 * document method, so hydrating every row would be wasted work.
 */
export const listDoctors = async (query: ListDoctorsQuery): Promise<PaginatedResult<unknown>> => {
  const filter = buildDoctorFilter(query);
  const { skip, limit } = buildPagination(query.page, query.limit);

  const [items, total] = await Promise.all([
    Doctor.find(filter)
      .sort(buildSort(query.sortBy, query.sortOrder))
      .skip(skip)
      .limit(limit)
      .lean(),
    Doctor.countDocuments(filter),
  ]);

  return { items, total, page: query.page, limit: query.limit };
};

/** Includes the patient count, which the UI needs to explain a refused delete. */
export const getDoctorById = async (id: string) => {
  const [doctor, patientCount] = await Promise.all([
    Doctor.findById(id).lean(),
    Patient.countDocuments({ doctorId: id }),
  ]);

  if (!doctor) {
    throw ApiError.notFound('Doctor not found');
  }

  return { ...doctor, patientCount };
};

/** A duplicate email surfaces as a 409 from the unique index, via the error handler. */
export const createDoctor = async (input: CreateDoctorInput) => {
  const doctor = await Doctor.create(input);
  return doctor.toObject();
};

export const updateDoctor = async (id: string, input: UpdateDoctorInput) => {
  const doctor = await Doctor.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  }).lean();

  if (!doctor) {
    throw ApiError.notFound('Doctor not found');
  }

  return doctor;
};

/**
 * Refused while the doctor still has patients.
 *
 * Cascading would delete records the admin never asked to remove, and
 * reassigning needs a target the spec does not define. Refusing is the only
 * option with no silent data loss, and it is recoverable — reassign or delete
 * the patients first.
 */
export const deleteDoctor = async (id: string): Promise<void> => {
  const doctor = await Doctor.findById(id).select('_id').lean();

  if (!doctor) {
    throw ApiError.notFound('Doctor not found');
  }

  const patientCount = await Patient.countDocuments({ doctorId: id });

  if (patientCount > 0) {
    throw ApiError.conflict(
      `Cannot delete this doctor: ${patientCount} patient${patientCount === 1 ? ' is' : 's are'} still assigned. Reassign or delete them first.`,
    );
  }

  await Doctor.deleteOne({ _id: id });
};

const assertDoctorExists = async (doctorId: string): Promise<void> => {
  const exists = await Doctor.exists({ _id: doctorId });

  if (!exists) {
    throw ApiError.notFound('Doctor not found');
  }
};

/** Index: { doctorId: 1, createdAt: -1 } */
export const listDoctorPatients = async (
  doctorId: string,
  query: DoctorPatientsQuery,
): Promise<PaginatedResult<unknown>> => {
  await assertDoctorExists(doctorId);

  const filter: FilterQuery<IPatient> = { doctorId };

  const search = buildSearchFilter(query.search, PATIENT_SEARCH_FIELDS);
  if (search) Object.assign(filter, search);

  if (query.condition) filter.condition = query.condition;

  const createdAt = buildDateRange(query.from, query.to);
  if (createdAt) filter.createdAt = createdAt;

  const { skip, limit } = buildPagination(query.page, query.limit);

  const [items, total] = await Promise.all([
    Patient.find(filter)
      .sort(buildSort(query.sortBy, query.sortOrder))
      .skip(skip)
      .limit(limit)
      .lean(),
    Patient.countDocuments(filter),
  ]);

  return { items, total, page: query.page, limit: query.limit };
};

export const addDoctorPatient = async (doctorId: string, input: CreatePatientInput) => {
  await assertDoctorExists(doctorId);

  const patient = await Patient.create({ ...input, doctorId });
  return patient.toObject();
};

/**
 * Scoped to the doctor in the URL, so a patient id belonging to a different
 * doctor is a 404 rather than a cross-doctor delete.
 *
 * A patient cannot exist without a doctor, so removing one from a doctor's
 * list deletes the record — there is no unlinked state to fall back to.
 */
export const removeDoctorPatient = async (doctorId: string, patientId: string): Promise<void> => {
  const result = await Patient.deleteOne({ _id: patientId, doctorId });

  if (result.deletedCount === 0) {
    await assertDoctorExists(doctorId);
    throw ApiError.notFound('Patient not found for this doctor');
  }
};
