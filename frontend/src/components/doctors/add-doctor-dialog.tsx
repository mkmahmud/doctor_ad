"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader, Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCreateDoctor } from "@/hooks/use-doctors";
import { isApiError } from "@/lib/api-error";
import { notify } from "@/lib/toast";
import { createDoctorSchema, type CreateDoctorInput } from "@/validators/doctor";

const FIELDS = [
  { name: "name", label: "Name", placeholder: "Dr. Alice Nowak", type: "text" },
  { name: "specialization", label: "Specialization", placeholder: "Cardiology", type: "text" },
  { name: "hospital", label: "Hospital", placeholder: "Square Hospital", type: "text" },
  { name: "phone", label: "Phone", placeholder: "+8801711000000", type: "tel" },
  { name: "email", label: "Email", placeholder: "alice@hospital.example", type: "email" },
] as const satisfies readonly { name: keyof CreateDoctorInput; label: string; placeholder: string; type: string }[];

const EMPTY_FORM: CreateDoctorInput = {
  name: "",
  specialization: "",
  hospital: "",
  phone: "",
  email: "",
};

const isFormField = (field: string): field is keyof CreateDoctorInput =>
  FIELDS.some((entry) => entry.name === field);

export function AddDoctorDialog() {
  const [open, setOpen] = useState(false);
  const createDoctor = useCreateDoctor();

  const form = useForm<CreateDoctorInput>({
    resolver: zodResolver(createDoctorSchema),
    defaultValues: EMPTY_FORM,
  });

  // Reopening should not show the last attempt's values or errors.
  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      form.reset(EMPTY_FORM);
      createDoctor.reset();
    }
  };

  const onSubmit = form.handleSubmit((input) => {
    createDoctor.mutate(input, {
      onSuccess: (doctor) => {
        notify.success("Doctor added", `${doctor.name} is now on the roster.`);
        handleOpenChange(false);
      },
      onError: (error) => {
        // A duplicate email comes back as a 409 naming the field; validation
        // failures arrive as a 422 with one entry per field.
        if (isApiError(error)) {
          for (const { field, message } of error.errors) {
            if (isFormField(field)) form.setError(field, { message });
          }
        }

        notify.error(error, "Could not add the doctor");
      },
    });
  });

  const isSubmitting = createDoctor.isPending;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus />
          Add doctor
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add doctor</DialogTitle>
          <DialogDescription>
            Every field is required. The email must be unique across the roster.
          </DialogDescription>
        </DialogHeader>

        <form id="add-doctor" onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map((entry) => {
            const error = form.formState.errors[entry.name];

            return (
              <Field
                key={entry.name}
                data-invalid={Boolean(error)}
                className={entry.name === "name" ? "sm:col-span-2" : undefined}
              >
                <FieldLabel htmlFor={entry.name}>{entry.label}</FieldLabel>
                <Input
                  id={entry.name}
                  type={entry.type}
                  placeholder={entry.placeholder}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(error)}
                  {...form.register(entry.name)}
                />
                <FieldError errors={[error]} />
              </Field>
            );
          })}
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
          <Button type="submit" form="add-doctor" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader className="animate-spin" />
                Adding…
              </>
            ) : (
              "Add doctor"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
