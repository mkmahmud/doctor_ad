import { ApiError } from '../utils/ApiError';

/* ---------------------------------------------------------------------------
 * Dashboard module — structure only.
 *
 * All four metrics are to be computed with MongoDB aggregation pipelines, not
 * application-side loops over fetched documents. See docs/DATABASE.md §6.4.
 * ------------------------------------------------------------------------- */

export interface DashboardStats {
  totalDoctors: number;
  totalPatients: number;
  patientsPerDoctor: { doctorId: string; doctorName: string; patientCount: number }[];
  patientsOverTime: { date: string; count: number }[];
}

export const getDashboardStats = async (_range: {
  from?: Date;
  to?: Date;
}): Promise<DashboardStats> => {
  throw ApiError.notImplemented('Dashboard statistics are not implemented yet');
};
