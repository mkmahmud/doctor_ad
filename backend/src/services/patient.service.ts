import type { FilterQuery } from 'mongoose';

import { Doctor } from '../models/doctor.model';
import { Patient, type IPatient } from '../models/patient.model';
import { ApiError } from '../utils/ApiError';
import { buildDateRange, buildPagination, buildSearchFilter, buildSort } from '../utils/query';
import type { PaginatedResult } from '../types/common';
import type { ListPatientsQuery, UpdatePatientInput } from '../validators/patient.validator';

/**
 * `?search=` matches part of a patient's name, as it is typed. Condition has
 * its own exact filter, so folding it in here would make the two controls
 * disagree about what "condition" means.
 *
 * Shared with the per-doctor patient list so the same box behaves the same way
 * on both screens.
 */
export const PATIENT_SEARCH_FIELDS = ['name'] as const;

const buildPatientFilter = (query: ListPatientsQuery): FilterQuery<IPatient> => {
  const filter: FilterQuery<IPatient> = {};

  const search = buildSearchFilter(query.search, PATIENT_SEARCH_FIELDS);
  if (search) Object.assign(filter, search);

  if (query.condition) filter.condition = query.condition;
  if (query.doctorId) filter.doctorId = query.doctorId;
  if (query.gender) filter.gender = query.gender;

  if (query.minAge !== undefined || query.maxAge !== undefined) {
    filter.age = {};
    if (query.minAge !== undefined) filter.age.$gte = query.minAge;
    if (query.maxAge !== undefined) filter.age.$lte = query.maxAge;
  }

  const createdAt = buildDateRange(query.from, query.to);
  if (createdAt) filter.createdAt = createdAt;

  return filter;
};

/**
 * The doctor is populated with only `name` and `specialization`. The patients
 * table shows the doctor's name, and projecting the two fields it needs keeps
 * the join payload small instead of pulling whole doctor documents.
 */
const DOCTOR_PROJECTION = 'name specialization';

export const listPatients = async (query: ListPatientsQuery): Promise<PaginatedResult<unknown>> => {
  const filter = buildPatientFilter(query);
  const { skip, limit } = buildPagination(query.page, query.limit);

  const [items, total] = await Promise.all([
    Patient.find(filter)
      .populate('doctorId', DOCTOR_PROJECTION)
      .sort(buildSort(query.sortBy, query.sortOrder))
      .skip(skip)
      .limit(limit)
      .lean(),
    Patient.countDocuments(filter),
  ]);

  return { items, total, page: query.page, limit: query.limit };
};

export const getPatientById = async (id: string) => {
  const patient = await Patient.findById(id).populate('doctorId', DOCTOR_PROJECTION).lean();

  if (!patient) {
    throw ApiError.notFound('Patient not found');
  }

  return patient;
};

/**
 * MongoDB does not enforce foreign keys, so a reassignment to an unknown
 * doctor is checked here rather than being allowed to write an orphan.
 */
export const updatePatient = async (id: string, input: UpdatePatientInput) => {
  if (input.doctorId) {
    const doctorExists = await Doctor.exists({ _id: input.doctorId });

    if (!doctorExists) {
      throw ApiError.unprocessable('Cannot reassign patient', [
        { field: 'doctorId', message: 'Doctor not found' },
      ]);
    }
  }

  const patient = await Patient.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  })
    .populate('doctorId', DOCTOR_PROJECTION)
    .lean();

  if (!patient) {
    throw ApiError.notFound('Patient not found');
  }

  return patient;
};

export const deletePatient = async (id: string): Promise<void> => {
  const result = await Patient.deleteOne({ _id: id });

  if (result.deletedCount === 0) {
    throw ApiError.notFound('Patient not found');
  }
};
