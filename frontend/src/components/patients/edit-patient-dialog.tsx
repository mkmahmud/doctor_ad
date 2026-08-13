"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  PatientFormFields,
  isPatientFormField,
  type PatientForm,
} from "@/components/patients/patient-form-fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUpdatePatient } from "@/hooks/use-patients";
import { isApiError } from "@/lib/api-error";
import { notify } from "@/lib/toast";
import type { Patient } from "@/types/patient";
import {
  createPatientFormSchema,
  type CreatePatientFormValues,
  type CreatePatientInput,
  type UpdatePatientInput,
} from "@/validators/patient";

/** The stored patient, as the form holds it: strings throughout. */
const toFormValues = (patient: Patient): CreatePatientFormValues => ({
  name: patient.name,
  age: String(patient.age),
  gender: patient.gender,
  phone: patient.phone,
  condition: patient.condition,
  email: patient.email ?? "",
  dateOfBirth: patient.dateOfBirth ? patient.dateOfBirth.slice(0, 10) : "",
});

/**
 * Only what actually changed. A PATCH that resends every field would clobber a
 * concurrent edit, and the API rejects an empty body — so an untouched form
 * closes without a request at all.
 */
const buildPatch = (patient: Patient, input: CreatePatientInput): UpdatePatientInput => {
  const patch: UpdatePatientInput = {};

  if (input.name !== patient.name) patch.name = input.name;
  if (input.age !== patient.age) patch.age = input.age;
  if (input.gender !== patient.gender) patch.gender = input.gender;
  if (input.phone !== patient.phone) patch.phone = input.phone;
  if (input.condition !== patient.condition) patch.condition = input.condition;
  if (input.email !== undefined && input.email !== patient.email) patch.email = input.email;

  const nextDob = input.dateOfBirth?.toISOString().slice(0, 10);
  const currentDob = patient.dateOfBirth?.slice(0, 10);
  if (nextDob !== undefined && nextDob !== currentDob) patch.dateOfBirth = input.dateOfBirth;

  return patch;
};

/**
 * The API has no way to unset an optional field — its schema accepts a valid
 * email or a date, never null — so a cleared box leaves the stored value
 * alone. Saying so beats a silent no-op.
 */
const clearedFields = (patient: Patient, input: CreatePatientInput): string[] => {
  const cleared: string[] = [];
  if (patient.email && input.email === undefined) cleared.push("Email");
  if (patient.dateOfBirth && input.dateOfBirth === undefined) cleared.push("Date of birth");
  return cleared;
};

interface Props {
  patient: Patient | null;
  onOpenChange: (open: boolean) => void;
}

function EditPatientForm({ patient, onOpenChange }: { patient: Patient; onOpenChange: (open: boolean) => void }) {
  const updatePatient = useUpdatePatient();

  const form: PatientForm = useForm<CreatePatientFormValues, unknown, CreatePatientInput>({
    resolver: zodResolver(createPatientFormSchema),
    defaultValues: toFormValues(patient),
  });

  const onSubmit = form.handleSubmit((input) => {
    const patch = buildPatch(patient, input);

    if (Object.keys(patch).length === 0) {
      notify.info("Nothing to save", "No fields were changed.");
      onOpenChange(false);
      return;
    }

    updatePatient.mutate(
      { id: patient._id, input: patch },
      {
        onSuccess: (updated) => {
          notify.success("Patient updated", `${updated.name}'s record was saved.`);

          const cleared = clearedFields(patient, input);
          if (cleared.length > 0) {
            notify.warning(
              `${cleared.join(" and ")} kept`,
              "The API cannot clear these fields once they are set.",
            );
          }

          onOpenChange(false);
        },
        onError: (error) => {
          if (isApiError(error)) {
            for (const { field, message } of error.errors) {
              if (isPatientFormField(field)) form.setError(field, { message });
            }
          }

          notify.error(error, "Could not save the patient");
        },
      },
    );
  });

  const isSubmitting = updatePatient.isPending;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Edit patient</DialogTitle>
        <DialogDescription>
          Changes apply to {patient.name}. The assigned doctor is not changed here.
        </DialogDescription>
      </DialogHeader>

      <form id="edit-patient" onSubmit={onSubmit} noValidate>
        <PatientFormFields form={form} disabled={isSubmitting} idPrefix="edit-patient" />
      </form>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        {/* Pending state is the button pulsing, not a spinner inside it. */}
        <Button
          type="submit"
          form="edit-patient"
          disabled={isSubmitting}
          className={isSubmitting ? "animate-pulse" : undefined}
        >
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
      </DialogFooter>
    </>
  );
}

export function EditPatientDialog({ patient, onOpenChange }: Props) {
  return (
    <Dialog open={Boolean(patient)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {/* Keyed on the patient, so the form is re-created with that record's
            values instead of an effect resetting it. */}
        {patient ? (
          <EditPatientForm key={patient._id} patient={patient} onOpenChange={onOpenChange} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
