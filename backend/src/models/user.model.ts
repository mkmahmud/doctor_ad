import bcrypt from 'bcryptjs';
import { Schema, model, type HydratedDocument, type Model } from 'mongoose';

import { USER_ROLES, type UserRole } from '../types/auth';

const BCRYPT_ROUNDS = 12;

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserMethods {
  comparePassword(candidate: string): Promise<boolean>;
}

export type UserModel = Model<IUser, Record<string, never>, IUserMethods>;
export type UserDocument = HydratedDocument<IUser, IUserMethods>;

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      // Never loaded unless explicitly re-selected with `.select('+password')`,
      // so it cannot leak through a forgotten projection.
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'admin',
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret.password;
        return ret;
      },
    },
  },
);

/*
 * The only index on this collection is the unique one on `email` declared
 * above, which serves the login lookup and guarantees one account per address.
 * Uniqueness is enforced by the index, not by an application-level pre-check —
 * the index is the only check that survives concurrent writes.
 */

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();

  this.password = await bcrypt.hash(this.password, BCRYPT_ROUNDS);
  return next();
});

userSchema.method(
  'comparePassword',
  function comparePassword(this: UserDocument, candidate: string): Promise<boolean> {
    return bcrypt.compare(candidate, this.password);
  },
);

export const User = model<IUser, UserModel>('User', userSchema);
