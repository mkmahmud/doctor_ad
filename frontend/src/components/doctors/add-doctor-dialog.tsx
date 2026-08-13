"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateDoctor } from "@/hooks/use-doctors";
import { isApiError } from "@/lib/api-error";
import { SPECIALIZATIONS } from "@/lib/specializations";
import { notify } from "@/lib/toast";
import { createDoctorSchema, type CreateDoctorInput } from "@/validators/doctor";

/**
 * The form, in reading order. Specialization is the one picker — the values
 * are a known set, so typing them by hand only invites near-duplicates that
 * the exact-match filter would then treat as different specialities.
 */
type DoctorField =
  | { name: keyof CreateDoctorInput; label: string; kind: "select"; wide?: boolean }
  | {
      name: keyof CreateDoctorInput;
      label: string;
      kind: "input";
      placeholder: string;
      type: string;
      wide?: boolean;
    };

const FIELDS: readonly DoctorField[] = [
  { name: "name", label: "Name", kind: "input", placeholder: "Dr. Alice Nowak", type: "text", wide: true },
  { name: "specialization", label: "Specialization", kind: "select" },
  { name: "hospital", label: "Hospital", kind: "input", placeholder: "Square Hospital", type: "text" },
  { name: "phone", label: "Phone", kind: "input", placeholder: "+8801711000000", type: "tel" },
  { name: "email", label: "Email", kind: "input", placeholder: "alice@hospital.example", type: "email" },
];

const EMPTY_FORM: CreateDoctorInput = {
  name: "",
  specialization: "",
  hospital: "",
  phone: "",
  email: "",
};

const isFormField = (field: string): field is keyof CreateDoctorInput =>
  field in EMPTY_FORM;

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
                className={entry.wide ? "sm:col-span-2" : undefined}
              >
                <FieldLabel htmlFor={entry.name}>{entry.label}</FieldLabel>

                {entry.kind === "select" ? (
                  <Controller
                    control={form.control}
                    name={entry.name}
                    render={({ field }) => (
                      // "" rather than undefined: Radix reads undefined as
                      // uncontrolled, so the field would flip modes on the
                      // first selection. An empty value shows the placeholder.
                      <Select
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger id={entry.name} aria-invalid={Boolean(error)}>
                          <SelectValue placeholder="Select a specialization" />
                        </SelectTrigger>
                        <SelectContent>
                          {SPECIALIZATIONS.map((specialization) => (
                            <SelectItem key={specialization} value={specialization}>
                              {specialization}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                ) : (
                  <Input
                    id={entry.name}
                    type={entry.type}
                    placeholder={entry.placeholder}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(error)}
                    {...form.register(entry.name)}
                  />
                )}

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
          {/* Pending state is the button pulsing, not a spinner inside it —
              the same idle animation the skeletons use. */}
          <Button
            type="submit"
            form="add-doctor"
            disabled={isSubmitting}
            className={isSubmitting ? "animate-pulse" : undefined}
          >
            {isSubmitting ? "Adding…" : "Add doctor"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
