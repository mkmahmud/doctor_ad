"use client";

import { Loader } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useRemoveDoctorPatient } from "@/hooks/use-doctors";
import { useDeletePatient } from "@/hooks/use-patients";
import { notify } from "@/lib/toast";
import type { Patient } from "@/types/patient";

interface Props {
  patient: Patient | null;
  /**
   * Set from a doctor's own view, where the delete is scoped to that doctor
   * (`DELETE /doctors/:id/patients/:patientId`) so a mismatched pair is a 404
   * rather than a cross-doctor delete. Omitted on the patients page, which
   * deletes by patient id. Either way the record is gone.
   */
  doctorId?: string;
  onOpenChange: (open: boolean) => void;
}

/**
 * Removing a patient deletes the record — a patient has nowhere to live
 * without a doctor — so this confirms first and says so plainly.
 */
export function DeletePatientDialog({ patient, doctorId, onOpenChange }: Props) {
  const removeFromDoctor = useRemoveDoctorPatient();
  const deletePatient = useDeletePatient();

  const isPending = removeFromDoctor.isPending || deletePatient.isPending;

  const handleConfirm = (event: React.MouseEvent) => {
    if (!patient) return;
    // Held open until the request settles, so the pending state is visible.
    event.preventDefault();

    const options = {
      onSuccess: () => {
        notify.success("Patient deleted", `${patient.name} was removed.`);
        onOpenChange(false);
      },
      onError: (error: unknown) => notify.error(error, "Could not delete the patient"),
    };

    if (doctorId) {
      removeFromDoctor.mutate({ id: doctorId, patientId: patient._id }, options);
    } else {
      deletePatient.mutate(patient._id, options);
    }
  };

  return (
    <AlertDialog open={Boolean(patient)} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {patient?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the patient record. It cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={isPending} onClick={handleConfirm}>
            {isPending ? (
              <>
                <Loader className="animate-spin" />
                Deleting…
              </>
            ) : (
              "Delete patient"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
