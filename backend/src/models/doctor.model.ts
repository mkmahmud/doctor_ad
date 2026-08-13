import { Schema, model, type HydratedDocument, type Model } from 'mongoose';

export interface IDoctor {
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export type DoctorModel = Model<IDoctor>;
export type DoctorDocument = HydratedDocument<IDoctor>;

const doctorSchema = new Schema<IDoctor, DoctorModel>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
      maxlength: 100,
    },
    hospital: {
      type: String,
      required: [true, 'Hospital is required'],
      trim: true,
      maxlength: 150,
    },
    phone: {
      // String, never Number — leading zeros and "+" country prefixes matter.
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
      maxlength: 20,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

/* ---------------------------------------------------------------------------
 * Indexes — one per query the spec requires, nothing speculative.
 *
 * Compounds follow ESR (Equality → Sort → Range): the filtered field leads and
 * the sort field trails, so a filtered + sorted + paginated list is served
 * straight from the index with no in-memory SORT stage.
 * ------------------------------------------------------------------------- */

// `?search=` across name and specialization. MongoDB permits only one text
// index per collection, hence one compound text index rather than two.
doctorSchema.index(
  { name: 'text', specialization: 'text' },
  { name: 'doctor_search_text', weights: { name: 3, specialization: 1 } },
);

doctorSchema.index({ hospital: 1, createdAt: -1 }); // hospital filter, newest first
doctorSchema.index({ specialization: 1, createdAt: -1 }); // specialization filter, newest first
doctorSchema.index({ createdAt: -1 }); // default list sort + date-range filter

export const Doctor = model<IDoctor, DoctorModel>('Doctor', doctorSchema);
