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
  
 * ------------------------------------------------------------------------- */

// No text index: `?search=` is a type-ahead substring match (see
// utils/query.ts), which a text index cannot serve — it tokenises into whole
// words. Keeping one would only tax every write.
//
// An existing database still holds the old index until it is dropped by hand:
//   db.doctors.dropIndex('doctor_search_text')

doctorSchema.index({ hospital: 1, createdAt: -1, _id: -1 }); // hospital filter, newest first
doctorSchema.index({ specialization: 1, createdAt: -1, _id: -1 }); // specialization filter
doctorSchema.index({ createdAt: -1, _id: -1 }); // default list sort + date-range filter

export const Doctor = model<IDoctor, DoctorModel>('Doctor', doctorSchema);
