"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import * as patientService from "@/services/patient.service";
import type { ListPatientsQuery } from "@/types/patient";
import type { UpdatePatientInput } from "@/validators/patient";

/**
 * A patient change moves the doctor's `patientCount` and its nested patient
 * list — both under the `detail` prefix — and the dashboard aggregates. The
 * doctor *lists* show no patient data, so they are deliberately left alone;
 * invalidating them would refetch the roster for nothing.
 */
const invalidatePatientBranches = (queryClient: QueryClient) => {
  void queryClient.invalidateQueries({ queryKey: queryKeys.patients.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.doctors.details() });
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
};

/**
 * Paginated, filterable patient list. Supports search, condition, doctor,
 * gender, an age range and a created-at range — see `ListPatientsQuery`.
 */
export function usePatients(query: ListPatientsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.patients.list(query),
    queryFn: ({ signal }) => patientService.listPatients(query, signal),
    placeholderData: keepPreviousData,
  });
}

/** One patient, with the doctor populated. Disabled until an id is known. */
export function usePatient(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.patients.detail(id ?? ""),
    queryFn: ({ signal }) => patientService.getPatient(id!, signal),
    enabled: Boolean(id),
  });
}

/** Also the reassignment path: pass `doctorId` to move the patient. */
export function useUpdatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdatePatientInput }) =>
      patientService.updatePatient(id, input),
    onSuccess: (patient) => {
      queryClient.setQueryData(queryKeys.patients.detail(patient._id), patient);
      invalidatePatientBranches(queryClient);
    },
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => patientService.deletePatient(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.patients.detail(id) });
      invalidatePatientBranches(queryClient);
    },
  });
}
