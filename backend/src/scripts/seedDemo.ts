import type { Types } from 'mongoose';

import { connectDatabase, disconnectDatabase } from '../config/database';
import { env } from '../config/env';
import { Doctor } from '../models/doctor.model';
import { PATIENT_GENDERS, Patient, type PatientGender } from '../models/patient.model';
import { User } from '../models/user.model';

/**
 * Demo data for the doctors and patients collections.
 *
 * The users collection is deliberately left alone: it holds exactly one
 * meaningful record — the admin — and `npm run seed:admin` already owns it.
 * A hundred fake admin accounts would be a liability, not a fixture.
 *
 *   npm run seed:demo                 refuses if data exists
 *   npm run seed:demo -- --append     adds to what is there
 *   npm run seed:demo -- --fresh      deletes doctors + patients first
 *   npm run seed:demo -- --doctors=50 --patients=400 --days=90 --seed=7
 *
 * Records are dated across the trailing window rather than all at "now", so
 * the dashboard's time series, its range filter and the date-range filters on
 * both list screens have something real to show.
 */

/* ---------------------------------------------------------------------------
 * Options
 * ------------------------------------------------------------------------- */

interface Options {
  doctors: number;
  patients: number;
  days: number;
  seed: number;
  mode: 'refuse' | 'append' | 'fresh';
}

const parseOptions = (argv: string[]): Options => {
  const flag = (name: string): boolean => argv.includes(`--${name}`);

  const number = (name: string, fallback: number): number => {
    const entry = argv.find((arg) => arg.startsWith(`--${name}=`));
    if (!entry) return fallback;

    const value = Number(entry.slice(name.length + 3));
    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`--${name} must be a non-negative number`);
    }

    return Math.floor(value);
  };

  return {
    doctors: number('doctors', 100),
    patients: number('patients', 100),
    days: number('days', 30),
    seed: number('seed', 20260813),
    mode: flag('fresh') ? 'fresh' : flag('append') ? 'append' : 'refuse',
  };
};

/* ---------------------------------------------------------------------------
 * Deterministic randomness
 *
 * A fixed seed means two runs produce the same roster: screenshots, demos and
 * bug reports stay reproducible. Pass --seed to get a different one.
 * ------------------------------------------------------------------------- */

const createRandom = (seed: number): (() => number) => {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* ---------------------------------------------------------------------------
 * Name and vocabulary pools
 * ------------------------------------------------------------------------- */

const DOCTOR_FIRST_NAMES = [
  'Alice', 'Farhana', 'Imran', 'Nusrat', 'Rafiq', 'Tanvir', 'Shamima', 'Kamrul',
  'Sadia', 'Mahbub', 'Rumana', 'Arif', 'Nabila', 'Shafiq', 'Tahmina', 'Zubair',
  'Priya', 'Hasan', 'Ayesha', 'Rezaul', 'Marium', 'Sohel', 'Nadia', 'Iqbal',
  'Lubna', 'Faisal',
];

const DOCTOR_LAST_NAMES = [
  'Nowak', 'Rahman', 'Chowdhury', 'Islam', 'Hossain', 'Ahmed', 'Karim', 'Siddiqui',
  'Bhuiyan', 'Mahmud', 'Alam', 'Haque', 'Sarker', 'Talukder', 'Molla', 'Khan',
  'Ali', 'Das', 'Roy', 'Barua',
];

const PATIENT_FIRST_NAMES = [
  'Jamil', 'Rehana', 'Sabbir', 'Mitu', 'Anwar', 'Shirin', 'Rakib', 'Farzana',
  'Habib', 'Nasrin', 'Tuhin', 'Sumaiya', 'Jahid', 'Rupa', 'Masud', 'Tania',
  'Bakul', 'Shanta', 'Rasel', 'Mou', 'Kabir', 'Nipa', 'Emon', 'Joya',
  'Belal', 'Runa', 'Shohag', 'Lima', 'Palash', 'Doli',
];

const PATIENT_LAST_NAMES = [
  'Rahman', 'Akter', 'Hossain', 'Begum', 'Uddin', 'Khatun', 'Miah', 'Sultana',
  'Chowdhury', 'Parvin', 'Sheikh', 'Nahar', 'Mondol', 'Yasmin', 'Gazi', 'Jahan',
];

/** Mirrors frontend/src/lib/specializations.ts, so the filter picker lines up. */
const SPECIALIZATIONS = [
  'Cardiology', 'Dermatology', 'Endocrinology', 'Gastroenterology', 'General Medicine',
  'Gynecology', 'Hematology', 'Nephrology', 'Neurology', 'Oncology', 'Ophthalmology',
  'Orthopedics', 'Pediatrics', 'Psychiatry', 'Pulmonology', 'Radiology', 'Rheumatology',
  'Urology',
];

const HOSPITALS = [
  { name: 'Square Hospital', domain: 'squarehospital.example' },
  { name: 'United Hospital', domain: 'unitedhospital.example' },
  { name: 'Evercare Dhaka', domain: 'evercare.example' },
  { name: 'Ibn Sina Medical', domain: 'ibnsina.example' },
  { name: 'LabAid Cardiac', domain: 'labaid.example' },
  { name: 'Popular Diagnostic', domain: 'populardiag.example' },
  { name: 'Green Life Hospital', domain: 'greenlife.example' },
  { name: 'BIRDEM General', domain: 'birdem.example' },
  { name: 'City Medical College', domain: 'citymedical.example' },
  { name: 'Anwer Khan Modern', domain: 'akmmch.example' },
];

const CONDITIONS = [
  'Hypertension', 'Type 2 Diabetes', 'Asthma', 'Migraine', 'Arthritis',
  'Anemia', 'Chronic Kidney Disease', 'Thyroid Disorder', 'Eczema', 'Gastritis',
  'Coronary Artery Disease', 'Depression', 'Osteoporosis', 'Sinusitis',
  'Pneumonia', 'Cataract', 'Lower Back Pain', 'Allergic Rhinitis',
];

/* ---------------------------------------------------------------------------
 * Generators
 * ------------------------------------------------------------------------- */

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * A timestamp inside the window, weighted towards the recent end.
 *
 * Squaring the roll biases the draw late, which gives the registrations chart
 * an upward trend instead of a flat band of noise. `bias` of 1 is uniform.
 */
const timestampIn = (
  random: () => number,
  startMs: number,
  endMs: number,
  bias: number,
): Date => {
  const roll = 1 - Math.pow(1 - random(), bias);
  const drawn = new Date(startMs + roll * (endMs - startMs));

  // Land on a plausible hour of the working day rather than a uniform smear
  // across midnight — UTC, because that is how the dashboard buckets days.
  drawn.setUTCHours(8 + Math.floor(random() * 10), Math.floor(random() * 60), 0, 0);

  // Clamped at both ends: moving the clock could otherwise push a record out
  // of the window, or a patient in front of the doctor they belong to.
  return new Date(Math.min(endMs, Math.max(startMs, drawn.getTime())));
};

const pick = <T>(random: () => number, items: readonly T[]): T =>
  items[Math.floor(random() * items.length)]!;

const slug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '');

/** 11-digit Bangladeshi mobile, as a string — leading zero and all. */
const phone = (random: () => number): string => {
  const prefix = pick(random, ['013', '014', '015', '016', '017', '018', '019']);
  const rest = Math.floor(random() * 100_000_000)
    .toString()
    .padStart(8, '0');
  return `+88${prefix}${rest}`;
};

interface SeedDoctor {
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const buildDoctors = (
  count: number,
  random: () => number,
  startMs: number,
  endMs: number,
  taken: Set<string>,
): SeedDoctor[] => {
  const doctors: SeedDoctor[] = [];

  for (let index = 0; index < count; index += 1) {
    const first = pick(random, DOCTOR_FIRST_NAMES);
    const last = pick(random, DOCTOR_LAST_NAMES);
    const hospital = pick(random, HOSPITALS);

    // Emails are unique in the schema, so a collision here — with this run or
    // with rows already in the database — has to be resolved before insert.
    let email = `${slug(first)}.${slug(last)}@${hospital.domain}`;
    for (let suffix = 2; taken.has(email); suffix += 1) {
      email = `${slug(first)}.${slug(last)}${suffix}@${hospital.domain}`;
    }
    taken.add(email);

    // Doctors join earlier than their patients arrive: they are drawn from the
    // front of the window, patients from behind whenever their doctor started.
    const createdAt = timestampIn(random, startMs, endMs, 0.75);

    doctors.push({
      name: `Dr. ${first} ${last}`,
      specialization: pick(random, SPECIALIZATIONS),
      hospital: hospital.name,
      phone: phone(random),
      email,
      createdAt,
      updatedAt: createdAt,
    });
  }

  return doctors;
};

interface DoctorRef {
  _id: Types.ObjectId;
  createdAt: Date;
}

interface SeedPatient {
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

/**
 * Patients are handed out unevenly on purpose.
 *
 * A flat one-each spread would make the "patients per doctor" chart a wall of
 * identical bars and the average meaningless. Weighting the draw gives a real
 * ranking to chart, and leaves a tail of doctors with nobody assigned — which
 * is what the "doctors without patients" tile is there to report.
 */
const buildPatients = (
  count: number,
  random: () => number,
  doctors: DoctorRef[],
  endMs: number,
): SeedPatient[] => {
  const weights = doctors.map(() => Math.pow(random(), 2.2));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  const patients: SeedPatient[] = [];

  for (let index = 0; index < count; index += 1) {
    let roll = random() * totalWeight;
    let doctorIndex = 0;
    while (doctorIndex < weights.length - 1) {
      roll -= weights[doctorIndex]!;
      if (roll <= 0) break;
      doctorIndex += 1;
    }

    const doctor = doctors[doctorIndex]!;

    // A patient cannot predate the doctor they are assigned to.
    const doctorMs = new Date(doctor.createdAt).getTime();
    const createdAt = timestampIn(random, Math.min(doctorMs, endMs), endMs, 0.8);

    const age = 1 + Math.floor(random() * 88);
    const hasEmail = random() < 0.6;
    const hasDob = random() < 0.7;

    const first = pick(random, PATIENT_FIRST_NAMES);
    const last = pick(random, PATIENT_LAST_NAMES);

    patients.push({
      doctorId: doctor._id,
      name: `${first} ${last}`,
      age,
      gender: pick(random, PATIENT_GENDERS),
      phone: phone(random),
      // Unique-ish, and patient email is neither required nor a lookup key.
      ...(hasEmail ? { email: `${slug(first)}.${slug(last)}${index}@example.com` } : {}),
      condition: pick(random, CONDITIONS),
      // Derived from the age so the two never contradict each other.
      ...(hasDob
        ? { dateOfBirth: new Date(Date.UTC(new Date().getUTCFullYear() - age, index % 12, (index % 27) + 1)) }
        : {}),
      createdAt,
      updatedAt: createdAt,
    });
  }

  return patients;
};

/* ---------------------------------------------------------------------------
 * Runner
 * ------------------------------------------------------------------------- */

const seedDemo = async (): Promise<void> => {
  const options = parseOptions(process.argv.slice(2));

  if (env.isProduction) {
    console.error('\n[seed] refusing to run with NODE_ENV=production.\n');
    process.exit(1);
  }

  await connectDatabase();

  const [existingDoctors, existingPatients, admin] = await Promise.all([
    Doctor.countDocuments(),
    Patient.countDocuments(),
    User.exists({ role: 'admin' }),
  ]);

  if (options.mode === 'refuse' && existingDoctors + existingPatients > 0) {
    console.error(
      `\n[seed] the database already holds ${existingDoctors} doctors and ` +
        `${existingPatients} patients.\n` +
        '       Re-run with --append to add to them, or --fresh to replace them.\n',
    );
    process.exit(1);
  }

  if (options.mode === 'fresh') {
    const [doctors, patients] = await Promise.all([
      Doctor.deleteMany({}),
      Patient.deleteMany({}),
    ]);
    console.log(
      `[seed] --fresh: removed ${doctors.deletedCount} doctors, ${patients.deletedCount} patients`,
    );
  }

  const random = createRandom(options.seed);
  const endMs = Date.now();
  const startMs = endMs - options.days * DAY_MS;

  // Existing addresses count against uniqueness too, so an --append run cannot
  // trip the unique index on a name it happens to regenerate.
  const taken = new Set(
    (await Doctor.find().select('email').lean()).map((doctor) => doctor.email),
  );

  const doctorDocs = buildDoctors(options.doctors, random, startMs, endMs, taken);

  // bulkWrite rather than insertMany, for its `timestamps: false`: that is what
  // lets createdAt be the date we generated instead of the moment of insert —
  // the whole point of a dated fixture. Documents are still cast and validated
  // against the schema on the way in.
  const doctorResult = await Doctor.bulkWrite(
    doctorDocs.map((document) => ({ insertOne: { document } })),
    { timestamps: false },
  );
  console.log(`[seed] ${doctorResult.insertedCount} doctors created`);

  // Patients attach to this run's doctors plus anything already on the roster,
  // so an --append run does not leave older doctors empty-handed.
  const roster: DoctorRef[] = (await Doctor.find().select('createdAt').lean()).map(
    (doctor) => ({ _id: doctor._id, createdAt: doctor.createdAt }),
  );

  const patientDocs = buildPatients(options.patients, random, roster, endMs);
  const patientResult = await Patient.bulkWrite(
    patientDocs.map((document) => ({ insertOne: { document } })),
    { timestamps: false },
  );
  console.log(`[seed] ${patientResult.insertedCount} patients created`);

  const withPatients = new Set(patientDocs.map((patient) => String(patient.doctorId)));
  const window = `${new Date(startMs).toISOString().slice(0, 10)} → ${new Date(endMs).toISOString().slice(0, 10)}`;

  console.log(
    `[seed] dated across ${options.days} days (${window}); ` +
      `${roster.length - withPatients.size} of ${roster.length} doctors left with no patients`,
  );

  if (!admin) {
    console.warn('[seed] no admin account found — run `npm run seed:admin` to sign in.');
  }
};

seedDemo()
  .catch((error: unknown) => {
    console.error('[seed] failed:', error);
    process.exitCode = 1;
  })
  .finally(() => {
    void disconnectDatabase();
  });
