"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useState } from "react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAddDoctorPatient } from "@/hooks/use-doctors";
import { isApiError } from "@/lib/api-error";
import { notify } from "@/lib/toast";
import {
  createPatientFormSchema,
  type CreatePatientFormValues,
  type CreatePatientInput,
} from "@/validators/patient";

const EMPTY_FORM: CreatePatientFormValues = {
  name: "",
  age: "",
  // Left unset so the select shows its placeholder rather than assuming one.
  gender: undefined as unknown as CreatePatientFormValues["gender"],
  phone: "",
  condition: "",
  email: "",
  dateOfBirth: "",
};

interface Props {
  doctorId: string;
  doctorName: string;
}

/**
 * Creating a patient goes through the doctor: `POST /doctors/:id/patients`.
 * There is no standalone create endpoint, because a patient cannot exist
 * without a doctor.
 */
export function AddPatientDialog({ doctorId, doctorName }: Props) {
  const [open, setOpen] = useState(false);
  const addPatient = useAddDoctorPatient();

  const form: PatientForm = useForm<CreatePatientFormValues, unknown, CreatePatientInput>({
    resolver: zodResolver(createPatientFormSchema),
    defaultValues: EMPTY_FORM,
  });

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      form.reset(EMPTY_FORM);
      addPatient.reset();
    }
  };

  const onSubmit = form.handleSubmit((input) => {
    addPatient.mutate(
      { id: doctorId, input },
      {
        onSuccess: (patient) => {
          notify.success("Patient added", `${patient.name} is now under ${doctorName}.`);
          handleOpenChange(false);
        },
        onError: (error) => {
          if (isApiError(error)) {
            for (const { field, message } of error.errors) {
              if (isPatientFormField(field)) form.setError(field, { message });
            }
          }

          notify.error(error, "Could not add the patient");
        },
      },
    );
  });

  const isSubmitting = addPatient.isPending;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus />
          Add patient
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add patient</DialogTitle>
          <DialogDescription>
            The patient is assigned to {doctorName}. Email and date of birth are optional.
          </DialogDescription>
        </DialogHeader>

        <form id="add-patient" onSubmit={onSubmit} noValidate>
          <PatientFormFields form={form} disabled={isSubmitting} idPrefix="add-patient" />
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          {/* Pending state is the button pulsing, not a spinner inside it. */}
          <Button
            type="submit"
            form="add-patient"
            disabled={isSubmitting}
            className={isSubmitting ? "animate-pulse" : undefined}
          >
            {isSubmitting ? "Adding…" : "Add patient"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
