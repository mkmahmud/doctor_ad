"use client";

import { Controller, type UseFormReturn } from "react-hook-form";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PATIENT_GENDERS } from "@/types/patient";
import type { CreatePatientFormValues, CreatePatientInput } from "@/validators/patient";

export type PatientForm = UseFormReturn<CreatePatientFormValues, unknown, CreatePatientInput>;

export const PATIENT_FORM_FIELDS = [
  "name",
  "age",
  "gender",
  "phone",
  "condition",
  "email",
  "dateOfBirth",
] as const;

export type PatientFormField = (typeof PATIENT_FORM_FIELDS)[number];

/** Narrows a field name from an API validation error to one this form owns. */
export const isPatientFormField = (field: string): field is PatientFormField =>
  (PATIENT_FORM_FIELDS as readonly string[]).includes(field);

interface Props {
  form: PatientForm;
  disabled?: boolean;
  /** Keeps input ids unique if two patient forms are ever mounted at once. */
  idPrefix?: string;
}

/**
 * The patient field set, shared by the add and edit dialogs so the two can
 * never drift apart. Each dialog owns its own `<form>`, submit and mutation.
 */
export function PatientFormFields({ form, disabled, idPrefix = "patient" }: Props) {
  const { errors } = form.formState;
  const id = (name: string) => `${idPrefix}-${name}`;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field data-invalid={Boolean(errors.name)} className="sm:col-span-2">
        <FieldLabel htmlFor={id("name")}>Name</FieldLabel>
        <Input
          id={id("name")}
          placeholder="Jamil Rahman"
          disabled={disabled}
          aria-invalid={Boolean(errors.name)}
          {...form.register("name")}
        />
        <FieldError errors={[errors.name]} />
      </Field>

      <Field data-invalid={Boolean(errors.age)}>
        <FieldLabel htmlFor={id("age")}>Age</FieldLabel>
        <Input
          id={id("age")}
          inputMode="numeric"
          placeholder="42"
          disabled={disabled}
          aria-invalid={Boolean(errors.age)}
          {...form.register("age")}
        />
        <FieldError errors={[errors.age]} />
      </Field>

      <Field data-invalid={Boolean(errors.gender)}>
        <FieldLabel htmlFor={id("gender")}>Gender</FieldLabel>
        <Controller
          control={form.control}
          name="gender"
          render={({ field }) => (
            <Select
              // "" rather than undefined: Radix reads undefined as
              // uncontrolled, so the field would flip modes on first
              // selection. An empty value still shows the placeholder.
              value={field.value ?? ""}
              onValueChange={field.onChange}
              disabled={disabled}
            >
              <SelectTrigger
                id={id("gender")}
                // Matches the items, which are capitalised for display while
                // the stored value stays lower-case.
                className="w-full capitalize"
                aria-invalid={Boolean(errors.gender)}
              >
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                {PATIENT_GENDERS.map((gender) => (
                  <SelectItem key={gender} value={gender} className="capitalize">
                    {gender}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError errors={[errors.gender]} />
      </Field>

      <Field data-invalid={Boolean(errors.phone)}>
        <FieldLabel htmlFor={id("phone")}>Phone</FieldLabel>
        <Input
          id={id("phone")}
          type="tel"
          placeholder="+8801811100000"
          disabled={disabled}
          aria-invalid={Boolean(errors.phone)}
          {...form.register("phone")}
        />
        <FieldError errors={[errors.phone]} />
      </Field>

      <Field data-invalid={Boolean(errors.condition)}>
        <FieldLabel htmlFor={id("condition")}>Condition</FieldLabel>
        <Input
          id={id("condition")}
          placeholder="Hypertension"
          disabled={disabled}
          aria-invalid={Boolean(errors.condition)}
          {...form.register("condition")}
        />
        <FieldError errors={[errors.condition]} />
      </Field>

      <Field data-invalid={Boolean(errors.email)}>
        <FieldLabel htmlFor={id("email")}>Email (optional)</FieldLabel>
        <Input
          id={id("email")}
          type="email"
          placeholder="jamil@example.com"
          disabled={disabled}
          aria-invalid={Boolean(errors.email)}
          {...form.register("email")}
        />
        <FieldError errors={[errors.email]} />
      </Field>

      <Field data-invalid={Boolean(errors.dateOfBirth)}>
        <FieldLabel htmlFor={id("dateOfBirth")}>Date of birth (optional)</FieldLabel>
        <Input
          id={id("dateOfBirth")}
          type="date"
          max={today}
          disabled={disabled}
          aria-invalid={Boolean(errors.dateOfBirth)}
          {...form.register("dateOfBirth")}
        />
        <FieldError errors={[errors.dateOfBirth]} />
      </Field>
    </div>
  );
}
