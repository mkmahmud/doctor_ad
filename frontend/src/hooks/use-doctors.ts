"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import * as doctorService from "@/services/doctor.service";
import type { ListDoctorsQuery } from "@/types/doctor";
import type { DoctorPatientsQuery } from "@/types/patient";
import type { CreateDoctorInput, UpdateDoctorInput } from "@/validators/doctor";
import type { CreatePatientInput } from "@/validators/patient";

/**
 * A doctor's roster changes what the patient list and the dashboard show, so
 * those branches are invalidated alongside the doctor branch.
 */
const invalidateDoctorBranches = (queryClient: QueryClient) => {
  void queryClient.invalidateQueries({ queryKey: queryKeys.doctors.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.patients.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
};

/**
 * Paginated, filterable doctor list.
 *
 * `keepPreviousData` holds the current page on screen while the next one
 * loads, so paging and typing in a search box do not blank the table.
 */
export function useDoctors(query: ListDoctorsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.doctors.list(query),
    queryFn: ({ signal }) => doctorService.listDoctors(query, signal),
    placeholderData: keepPreviousData,
  });
}

/** One doctor, including `patientCount`. Disabled until an id is known. */
export function useDoctor(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.doctors.detail(id ?? ""),
    queryFn: ({ signal }) => doctorService.getDoctor(id!, signal),
    enabled: Boolean(id),
  });
}

/** Patients belonging to one doctor. */
export function useDoctorPatients(id: string | undefined, query: DoctorPatientsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.doctors.patients(id ?? "", query),
    queryFn: ({ signal }) => doctorService.listDoctorPatients(id!, query, signal),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}

export function useCreateDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateDoctorInput) => doctorService.createDoctor(input),
    onSuccess: () => invalidateDoctorBranches(queryClient),
  });
}

export function useUpdateDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateDoctorInput }) =>
      doctorService.updateDoctor(id, input),
    onSuccess: () => invalidateDoctorBranches(queryClient),
  });
}

/** Rejected with a 409 while the doctor still has patients. */
export function useDeleteDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => doctorService.deleteDoctor(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.doctors.detail(id) });
      invalidateDoctorBranches(queryClient);
    },
  });
}

/** Creating a patient — the only route that can, since a patient needs a doctor. */
export function useAddDoctorPatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CreatePatientInput }) =>
      doctorService.addDoctorPatient(id, input),
    onSuccess: () => invalidateDoctorBranches(queryClient),
  });
}

/** Removing a patient from a doctor deletes the patient record. */
export function useRemoveDoctorPatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, patientId }: { id: string; patientId: string }) =>
      doctorService.removeDoctorPatient(id, patientId),
    onSuccess: (_data, { patientId }) => {
      queryClient.removeQueries({ queryKey: queryKeys.patients.detail(patientId) });
      invalidateDoctorBranches(queryClient);
    },
  });
}
