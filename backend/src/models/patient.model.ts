import { Schema, model, type HydratedDocument, type Model, type Types } from 'mongoose';

export const PATIENT_GENDERS = ['male', 'female', 'other'] as const;

export type PatientGender = (typeof PATIENT_GENDERS)[number];

export interface IPatient {
  /** Owning doctor. A patient cannot exist without one. */
  doctorId: Types.ObjectId;
  name: string;
  age: number;
  gender: PatientGender;
  phone: string;
  email?: string;
  condition: string;
  dateOfBirth?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type PatientModel = Model<IPatient>;
export type PatientDocument = HydratedDocument<IPatient>;

const patientSchema = new Schema<IPatient, PatientModel>(
  {
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'A patient must belong to a doctor'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [0, 'Age cannot be negative'],
      max: [120, 'Age must be 120 or below'],
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: PATIENT_GENDERS,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
      maxlength: 20,
    },
    email: {
      // Optional: not every patient record will carry one, and it is not a
      // lookup key here, so it is neither required nor unique.
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    condition: {
      type: String,
      required: [true, 'Condition is required'],
      trim: true,
      maxlength: 200,
    },
    dateOfBirth: {
      // Optional: `age` is the field the spec filters and reports on. DOB is
      // stored when known but nothing derives from it.
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

/* ---------------------------------------------------------------------------
 * Indexes — see doctor.model.ts for the ESR rationale.
 * ------------------------------------------------------------------------- */

// The hottest query in the app: "this doctor's patients, newest first",
// paginated. Its leftmost prefix also serves every lookup by doctorId alone,
// which is why no standalone { doctorId: 1 } index exists — it would be pure
// write cost for zero additional coverage.
patientSchema.index({ doctorId: 1, createdAt: -1 });

patientSchema.index({ name: 'text' }, { name: 'patient_search_text' }); // `?search=`
patientSchema.index({ condition: 1, createdAt: -1 }); // condition filter, newest first
patientSchema.index({ createdAt: -1 }); // list sort, date range, dashboard time series

export const Patient = model<IPatient, PatientModel>('Patient', patientSchema);
