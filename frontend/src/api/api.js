// Mock API. Every page calls only these functions.
// Later, replace each body with a fetch() to the Java backend; the pages stay the same.
// Data lives in localStorage so it survives page reloads; resetData() restores the seed.

import { seedStudents, seedAdmins, seedDrives, seedApplications } from '../mock/data';
import { extraStudents, liveDrive, liveApplications, liveDay } from '../mock/liveSeed';

export const DB_KEY = 'pp-db-v4';
const SESSION_KEY = 'pp-session';
const DELAY_MS = 700;            // fake network delay, so waits behave like the real backend
const REVIEW_AFTER_MS = 4000;    // Applied -> Under review after this long
export const DREAM_FACTOR = 1.5; // a placed student needs a package >= 1.5x their offer

export class ApiError extends Error {
  constructor(status, code, message, reasons = []) {
    super(message);
    this.status = status;   // HTTP status the real backend will send
    this.code = code;
    this.reasons = reasons;
  }
}

const clone = (x) => JSON.parse(JSON.stringify(x));
const wait = (ms = DELAY_MS) => new Promise((r) => setTimeout(r, ms));

function seed() {
  const today = todayIso();
  const now = Date.now();
  const drive = liveDrive(today);
  drive.live = liveDay(today, now);
  // Candidates already out of the running day have a rejected application.
  const apps = liveApplications(today, now);
  for (const c of drive.live.candidates) {
    if (c.state === 'out') apps.find((a) => a.studentId === c.studentId).status = 'Rejected';
  }
  return {
    students: [...clone(seedStudents), ...extraStudents()],
    admins: clone(seedAdmins),
    drives: [...clone(seedDrives), drive],
    applications: [...clone(seedApplications), ...apps],
    nextId: { student: 50, application: 200, drive: 50 },
  };
}

function load() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const db = seed();
    save(db);
    return db;
  }
  return JSON.parse(raw);
}

function save(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function publicStudent(s) {
  const { password, ...rest } = s;
  return rest;
}

// ---------- Session ----------

// "Remember me" keeps the session in localStorage (survives closing the browser);
// otherwise it is kept in sessionStorage (ends when the tab is closed).
export function getSession() {
  const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

// Without "Remember me" the login lives only in this tab, so an officer (remembered) and a
// student (not remembered) can be logged in side by side in two tabs, e.g. for a drive day demo.
function startSession(session, remember) {
  sessionStorage.removeItem(SESSION_KEY);
  if (remember) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

function requireSession(role) {
  const session = getSession();
  if (!session) throw new ApiError(401, 'UNAUTHORIZED', 'Please log in first.');
  if (role && session.role !== role) throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this page.');
  return session;
}

export async function login(email, password, remember = false) {
  await wait();
  const db = load();
  const e = (email || '').trim().toLowerCase();
  if (!e || !password) throw new ApiError(400, 'VALIDATION', 'Email and password are required.');
  const admin = db.admins.find((a) => a.email === e && a.password === password);
  if (admin) {
    return startSession({ userId: admin.id, role: 'admin', name: admin.name }, remember);
  }
  const student = db.students.find((s) => s.email === e && s.password === password);
  if (!student) throw new ApiError(401, 'BAD_CREDENTIALS', 'Invalid email or password.');
  return startSession({ userId: student.id, role: 'student', name: student.name }, remember);
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

// ---------- Register ----------

export const ROLL_PATTERN = /^\d{2}[A-Z]{2,5}\d{3}$/; // e.g. 22CSE045
export const PHONE_PATTERN = /^[6-9]\d{9}$/;          // Indian mobile number

export async function register(form) {
  await wait();
  const db = load();
  const errors = {};
  const email = (form.email || '').trim().toLowerCase();
  if (!form.name || form.name.trim().length < 3) errors.name = 'Name must have at least 3 letters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email.';
  else if (db.students.some((s) => s.email === email)) errors.email = 'This email is already registered.';
  if (!PHONE_PATTERN.test(form.phone || '')) errors.phone = 'Enter a 10-digit mobile number starting with 6–9.';
  if (!form.password || form.password.length < 8) errors.password = 'Password must have at least 8 characters.';
  if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  if (!ROLL_PATTERN.test(form.roll || '')) errors.roll = 'Roll number format: 22CSE045.';
  else if (db.students.some((s) => s.roll === form.roll)) errors.roll = 'This roll number is already registered.';
  if (!form.branch) errors.branch = 'Choose your branch.';
  const cgpa = Number(form.cgpa);
  if (form.cgpa === '' || Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) errors.cgpa = 'CGPA must be between 0 and 10.';
  const backlogs = Number(form.backlogs);
  if (form.backlogs === '' || !Number.isInteger(backlogs) || backlogs < 0) errors.backlogs = 'Backlogs must be 0 or more.';
  if (!form.gender) errors.gender = 'Choose an option.';
  if (!form.terms) errors.terms = 'You must accept the placement rules.';
  if (Object.keys(errors).length) throw new ApiError(400, 'VALIDATION', 'Please fix the highlighted fields.', errors);

  const student = {
    id: db.nextId.student++,
    name: form.name.trim(), email, password: form.password, phone: form.phone, roll: form.roll,
    branch: form.branch, cgpa, backlogs, gender: form.gender, roles: form.roles || [],
    resume: form.resumeName || null, currentOfferLpa: null, preferences: [],
  };
  db.students.push(student);
  save(db);
  return publicStudent(student);
}

// ---------- Eligibility rule engine ----------
// Each rule returns null when it passes, or the reason it fails.

const rules = [
  { name: 'CGPA cutoff', check: (s, d) => (s.cgpa >= d.minCgpa ? null : `CGPA ${s.cgpa} is below the cutoff of ${d.minCgpa}.`) },
  { name: 'No active backlogs', check: (s) => (s.backlogs === 0 ? null : `You have ${s.backlogs} active backlog(s); 0 are allowed.`) },
  { name: 'Eligible branch', check: (s, d) => (d.branches.includes(s.branch) ? null : `${s.branch} is not an eligible branch for this drive.`) },
  { name: 'Dream offer rule', check: (s, d) => {
    if (s.currentOfferLpa == null) return null;
    const needed = +(s.currentOfferLpa * DREAM_FACTOR).toFixed(2);
    return d.packageLpa >= needed ? null
      : `You hold an offer of ${s.currentOfferLpa} LPA, so a new package must be at least ${needed} LPA.`;
  } },
  { name: 'Before deadline', check: (s, d) => (isClosed(d) ? 'The application deadline has passed.' : null) },
];

export function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function isClosed(drive) {
  return !!drive.closedByOfficer || new Date(drive.deadline + 'T23:59:59') < new Date();
}

function eligibilityChecks(student, drive) {
  return rules.map((r) => {
    const reason = r.check(student, drive);
    return { rule: r.name, passed: !reason, reason };
  });
}

function eligibilityReasons(student, drive) {
  return eligibilityChecks(student, drive).filter((c) => !c.passed).map((c) => c.reason);
}

// ---------- Drives ----------

export async function getDrives(filters = {}) {
  await wait();
  const session = requireSession();
  const db = load();
  const student = session.role === 'student' ? db.students.find((s) => s.id === session.userId) : null;
  advanceStatuses(db);
  let list = db.drives.map((d) => {
    const mine = student ? db.applications.find((a) => a.studentId === student.id && a.driveId === d.id) : null;
    return {
      ...d,
      closed: isClosed(d),
      eligible: student ? eligibilityReasons(student, d).length === 0 : null,
      myStatus: mine ? mine.status : null,
    };
  });

  const q = (filters.search || '').trim().toLowerCase();
  if (q) list = list.filter((d) => d.company.toLowerCase().includes(q) || d.role.toLowerCase().includes(q));
  if (filters.branch) list = list.filter((d) => d.branches.includes(filters.branch));
  if (filters.type && filters.type !== 'All') list = list.filter((d) => d.type === filters.type);
  if (filters.locations && filters.locations.length) list = list.filter((d) => filters.locations.includes(d.location));
  if (filters.eligibleOnly && student) list = list.filter((d) => d.eligible);

  const sorters = {
    company: (a, b) => a.company.localeCompare(b.company),
    package: (a, b) => a.packageLpa - b.packageLpa,
    cgpa: (a, b) => a.minCgpa - b.minCgpa,
    deadline: (a, b) => a.deadline.localeCompare(b.deadline),
  };
  if (filters.sortBy && sorters[filters.sortBy]) {
    list.sort(sorters[filters.sortBy]);
    if (filters.sortDir === 'desc') list.reverse();
  }
  return list;
}

export async function getDrive(id) {
  await wait();
  const session = requireSession();
  const db = load();
  const drive = db.drives.find((d) => d.id === Number(id));
  if (!drive) throw new ApiError(404, 'NOT_FOUND', 'Drive not found.');
  const result = { ...drive, closed: isClosed(drive), reasons: [], checks: [], application: null };
  if (session.role === 'student') {
    const student = db.students.find((s) => s.id === session.userId);
    result.checks = eligibilityChecks(student, drive);
    result.reasons = result.checks.filter((c) => !c.passed).map((c) => c.reason);
    result.application = db.applications.find((a) => a.studentId === student.id && a.driveId === drive.id) || null;
  }
  return result;
}

// Company profile is public: it opens in a new tab.
export async function getCompany(driveId) {
  await wait(300);
  const drive = load().drives.find((d) => d.id === Number(driveId));
  if (!drive) throw new ApiError(404, 'NOT_FOUND', 'Company not found.');
  return drive;
}

// ---------- Applications ----------

export async function apply(driveId, { slot, resume, jdRead }) {
  await wait();
  const session = requireSession('student');
  const db = load();
  const student = db.students.find((s) => s.id === session.userId);
  const drive = db.drives.find((d) => d.id === Number(driveId));
  if (!drive) throw new ApiError(404, 'NOT_FOUND', 'Drive not found.');
  const existing = db.applications.find((a) => a.studentId === student.id && a.driveId === drive.id);
  if (existing && existing.status === 'Withdrawn') {
    throw new ApiError(409, 'WITHDRAWN', 'You withdrew from this drive, so you cannot apply again.');
  }
  if (existing) throw new ApiError(409, 'DUPLICATE', 'You have already applied to this drive.');
  const reasons = eligibilityReasons(student, drive);
  if (reasons.length) throw new ApiError(403, 'NOT_ELIGIBLE', 'You are not eligible for this drive.', reasons);
  if (!jdRead) throw new ApiError(400, 'VALIDATION', 'Confirm that you have read the job description.');
  if (!slot) throw new ApiError(400, 'VALIDATION', 'Choose an interview date.');
  if (!(drive.slots || []).includes(slot)) throw new ApiError(400, 'VALIDATION', 'Choose one of the interview dates offered for this drive.');
  const clash = db.applications.find((a) => a.studentId === student.id && a.slot === slot
    && !['Withdrawn', 'Rejected', 'Offer declined'].includes(a.status));
  if (clash) {
    const other = db.drives.find((d) => d.id === clash.driveId);
    throw new ApiError(409, 'SLOT_CLASH', `You already have an interview with ${other.company} on ${slot}.`);
  }
  const application = {
    id: db.nextId.application++, studentId: student.id, driveId: drive.id,
    status: 'Applied', appliedAt: Date.now(), slot, resume: resume || null,
  };
  db.applications.push(application);
  save(db);
  return application;
}

// Moves Applied -> Under review once enough time has passed (stands in for a backend job).
function advanceStatuses(db) {
  let changed = false;
  for (const a of db.applications) {
    if (a.status === 'Applied' && Date.now() - a.appliedAt >= REVIEW_AFTER_MS) {
      a.status = 'Under review';
      changed = true;
    }
  }
  if (changed) save(db);
}

function withDrive(db, a) {
  const d = db.drives.find((x) => x.id === a.driveId);
  return { ...a, company: d.company, role: d.role, packageLpa: d.packageLpa, ctc: d.ctc };
}

export async function getMyApplications({ quiet = false } = {}) {
  if (!quiet) await wait();
  const session = requireSession('student');
  const db = load();
  advanceStatuses(db);
  return db.applications.filter((a) => a.studentId === session.userId).map((a) => withDrive(db, a))
    .sort((a, b) => b.appliedAt - a.appliedAt);
}

const WITHDRAWABLE = ['Applied', 'Under review', 'Shortlisted'];
const FINAL = ['Withdrawn', 'Offer accepted', 'Offer declined'];

export async function withdraw(applicationId, reason) {
  await wait();
  const session = requireSession('student');
  const db = load();
  const a = db.applications.find((x) => x.id === Number(applicationId) && x.studentId === session.userId);
  if (!a) throw new ApiError(404, 'NOT_FOUND', 'Application not found.');
  if (!WITHDRAWABLE.includes(a.status)) throw new ApiError(409, 'NOT_ALLOWED', `An application that is "${a.status}" cannot be withdrawn.`);
  a.status = 'Withdrawn';
  a.withdrawReason = reason || '';
  save(db);
  return withDrive(db, a);
}

export async function getProfile() {
  await wait(300);
  const session = requireSession('student');
  const s = load().students.find((x) => x.id === session.userId);
  return publicStudent(s);
}

export async function savePreferences(driveIds) {
  await wait();
  const session = requireSession('student');
  const db = load();
  const s = db.students.find((x) => x.id === session.userId);
  s.preferences = driveIds.map(Number);
  save(db);
  return s.preferences;
}

// ---------- Offers ----------
// Accepting an offer works like a transaction: the offer is accepted, other pending offers
// are declined, and applications that no longer meet the dream offer rule are withdrawn.
export async function acceptOffer(applicationId) {
  await wait();
  const session = requireSession('student');
  const db = load();
  const a = db.applications.find((x) => x.id === Number(applicationId) && x.studentId === session.userId);
  if (!a) throw new ApiError(404, 'NOT_FOUND', 'Application not found.');
  if (a.status !== 'Selected') throw new ApiError(409, 'NOT_ALLOWED', 'There is no offer to accept on this application.');
  const s = db.students.find((x) => x.id === session.userId);
  const d = db.drives.find((x) => x.id === a.driveId);
  a.status = 'Offer accepted';
  s.currentOfferLpa = Math.max(s.currentOfferLpa || 0, d.packageLpa);
  const needed = +(s.currentOfferLpa * DREAM_FACTOR).toFixed(2);
  const affected = [];
  for (const other of db.applications.filter((x) => x.studentId === s.id && x.id !== a.id)) {
    const od = db.drives.find((x) => x.id === other.driveId);
    if (other.status === 'Selected') {
      other.status = 'Offer declined';
      affected.push(`${od.company} offer declined`);
    } else if (WITHDRAWABLE.includes(other.status) && od.packageLpa < needed) {
      other.status = 'Withdrawn';
      other.withdrawReason = `Automatically withdrawn: package is below ${needed} LPA (1.5x your accepted offer).`;
      affected.push(`${od.company} withdrawn`);
    }
  }
  save(db);
  return { company: d.company, packageLpa: d.packageLpa, affected };
}

export async function declineOffer(applicationId) {
  await wait();
  const session = requireSession('student');
  const db = load();
  const a = db.applications.find((x) => x.id === Number(applicationId) && x.studentId === session.userId);
  if (!a) throw new ApiError(404, 'NOT_FOUND', 'Application not found.');
  if (a.status !== 'Selected') throw new ApiError(409, 'NOT_ALLOWED', 'There is no offer to decline on this application.');
  a.status = 'Offer declined';
  save(db);
  return withDrive(db, a);
}

// ---------- Student profile ----------

export async function updateProfile({ phone, roles, resume }) {
  await wait();
  const session = requireSession('student');
  const errors = {};
  if (!PHONE_PATTERN.test(phone || '')) errors.phone = 'Enter a 10-digit mobile number starting with 6–9.';
  if (!roles || roles.length === 0) errors.roles = 'Choose at least one preferred role.';
  if (resume && !/\.pdf$/i.test(resume)) errors.resume = 'Resume must be a PDF file.';
  if (Object.keys(errors).length) throw new ApiError(400, 'VALIDATION', 'Please fix the highlighted fields.', errors);
  const db = load();
  const s = db.students.find((x) => x.id === session.userId);
  s.phone = phone;
  s.roles = roles;
  if (resume) s.resume = resume;
  save(db);
  return publicStudent(s);
}

export async function changePassword({ current, next, confirm }) {
  await wait();
  const session = requireSession('student');
  const db = load();
  const s = db.students.find((x) => x.id === session.userId);
  const errors = {};
  if (current !== s.password) errors.current = 'Current password is wrong.';
  if (!next || next.length < 8) errors.next = 'New password must have at least 8 characters.';
  else if (next === current) errors.next = 'New password must be different from the current one.';
  if (next !== confirm) errors.confirm = 'Passwords do not match.';
  if (Object.keys(errors).length) throw new ApiError(400, 'VALIDATION', 'Please fix the highlighted fields.', errors);
  s.password = next;
  save(db);
  return true;
}

// ---------- Student home ----------

export async function getStudentHome() {
  await wait();
  const session = requireSession('student');
  const db = load();
  advanceStatuses(db);
  const s = db.students.find((x) => x.id === session.userId);
  const apps = db.applications.filter((a) => a.studentId === s.id).map((a) => withDrive(db, a));
  const today = todayIso();
  const active = apps.filter((a) => ['Applied', 'Under review', 'Shortlisted', 'Selected'].includes(a.status));
  const nextInterview = active.filter((a) => a.slot >= today).sort((a, b) => a.slot.localeCompare(b.slot))[0] || null;
  const appliedDriveIds = new Set(apps.map((a) => a.driveId));
  const closingSoon = db.drives
    .filter((d) => !appliedDriveIds.has(d.id) && eligibilityReasons(s, d).length === 0)
    .sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 4);
  return {
    student: publicStudent(s),
    counts: {
      active: active.length,
      shortlisted: apps.filter((a) => a.status === 'Shortlisted').length,
      offers: apps.filter((a) => a.status === 'Selected').length,
      eligibleDrives: db.drives.filter((d) => eligibilityReasons(s, d).length === 0).length,
    },
    pendingOffers: apps.filter((a) => a.status === 'Selected'),
    nextInterview,
    closingSoon,
  };
}

// ---------- Admin ----------

export async function getAllApplications(filters = {}) {
  await wait();
  requireSession('admin');
  const db = load();
  advanceStatuses(db);
  let list = db.applications.map((a) => {
    const s = db.students.find((x) => x.id === a.studentId);
    return { ...withDrive(db, a), studentName: s.name, roll: s.roll, branch: s.branch, cgpa: s.cgpa, backlogs: s.backlogs };
  });
  if (filters.driveId) list = list.filter((a) => a.driveId === Number(filters.driveId));
  if (filters.status) list = list.filter((a) => a.status === filters.status);
  return list.sort((a, b) => a.id - b.id);
}

export async function setStatus(applicationIds, status) {
  await wait();
  requireSession('admin');
  if (!['Shortlisted', 'Rejected', 'Selected'].includes(status)) throw new ApiError(400, 'VALIDATION', 'Unknown status.');
  const db = load();
  // Like a transaction: check every row first, change nothing if one is invalid.
  const apps = applicationIds.map((id) => db.applications.find((a) => a.id === Number(id)));
  if (apps.some((a) => !a)) throw new ApiError(404, 'NOT_FOUND', 'Application not found.');
  const bad = apps.find((a) => FINAL.includes(a.status));
  if (bad) throw new ApiError(409, 'NOT_ALLOWED', `Application #${bad.id} is "${bad.status}" and can no longer be changed.`);
  for (const a of apps) a.status = status; // "Selected" makes an offer; the student accepts or declines it
  save(db);
  return apps.length;
}

export async function updateStudentCgpa(studentId, cgpa) {
  return updateStudent(studentId, { cgpa });
}

// Officer corrects academic data. Students cannot change these themselves.
export async function updateStudent(studentId, { cgpa, backlogs }) {
  await wait(400);
  requireSession('admin');
  const db = load();
  const s = db.students.find((x) => x.id === Number(studentId));
  if (!s) throw new ApiError(404, 'NOT_FOUND', 'Student not found.');
  if (cgpa !== undefined) {
    const value = Number(cgpa);
    if (cgpa === '' || Number.isNaN(value) || value < 0 || value > 10) throw new ApiError(400, 'VALIDATION', 'CGPA must be between 0 and 10.');
    s.cgpa = value;
  }
  if (backlogs !== undefined) {
    const value = Number(backlogs);
    if (backlogs === '' || !Number.isInteger(value) || value < 0) throw new ApiError(400, 'VALIDATION', 'Backlogs must be 0 or more.');
    s.backlogs = value;
  }
  save(db);
  return publicStudent(s);
}

// ---------- Admin: drives (companies and their criteria) ----------

// Students who meet the drive's criteria, ignoring whether it is still open.
function meetsCriteria(s, d) {
  return eligibilityReasons(s, { ...d, closedByOfficer: false, deadline: '9999-12-31' }).length === 0;
}

function driveStats(db, d) {
  const apps = db.applications.filter((a) => a.driveId === d.id && a.status !== 'Withdrawn');
  const eligibleCount = db.students.filter((s) => meetsCriteria(s, d)).length;
  return {
    ...d,
    closed: isClosed(d),
    applicants: apps.length,
    shortlisted: apps.filter((a) => a.status === 'Shortlisted').length,
    selected: apps.filter((a) => ['Selected', 'Offer accepted'].includes(a.status)).length,
    eligibleCount,
  };
}

export async function getAllDrivesForAdmin(filters = {}) {
  await wait();
  requireSession('admin');
  const db = load();
  advanceStatuses(db);
  let list = db.drives.map((d) => driveStats(db, d));
  const q = (filters.search || '').trim().toLowerCase();
  if (q) list = list.filter((d) => d.company.toLowerCase().includes(q) || d.role.toLowerCase().includes(q));
  if (filters.state === 'open') list = list.filter((d) => !d.closed);
  if (filters.state === 'closed') list = list.filter((d) => d.closed);
  return list.sort((a, b) => a.id - b.id);
}

export async function getDriveForAdmin(id) {
  await wait();
  requireSession('admin');
  const db = load();
  advanceStatuses(db);
  const d = db.drives.find((x) => x.id === Number(id));
  if (!d) throw new ApiError(404, 'NOT_FOUND', 'Drive not found.');
  const applicants = db.applications.filter((a) => a.driveId === d.id).map((a) => {
    const s = db.students.find((x) => x.id === a.studentId);
    return { ...a, studentName: s.name, roll: s.roll, branch: s.branch, cgpa: s.cgpa, backlogs: s.backlogs };
  }).sort((a, b) => a.id - b.id);
  const appliedIds = new Set(applicants.filter((a) => a.status !== 'Withdrawn').map((a) => a.studentId));
  const eligibleNotApplied = db.students
    .filter((s) => !appliedIds.has(s.id) && meetsCriteria(s, d))
    .map(publicStudent);
  return { ...driveStats(db, d), applicants, eligibleNotApplied };
}

function validateDrive(form) {
  const errors = {};
  const num = (v) => (v === '' || v === null || v === undefined ? NaN : Number(v));
  if (!form.company || form.company.trim().length < 2) errors.company = 'Enter the company name.';
  if (!form.role || form.role.trim().length < 2) errors.role = 'Enter the job title.';
  if (!['Full-time', 'Internship'].includes(form.type)) errors.type = 'Choose a job type.';
  const pkg = num(form.packageLpa);
  if (Number.isNaN(pkg) || pkg <= 0 || pkg > 100) errors.packageLpa = 'Package must be between 0.1 and 100 LPA.';
  const cgpa = num(form.minCgpa);
  if (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) errors.minCgpa = 'Minimum CGPA must be between 0 and 10.';
  if (!form.branches || form.branches.length === 0) errors.branches = 'Choose at least one eligible branch.';
  if (!form.location) errors.location = 'Choose a location.';
  if (!form.jobRole) errors.jobRole = 'Choose a role category.';
  if (!form.deadline) errors.deadline = 'Choose a deadline.';
  else if (!form.id && form.deadline < todayIso()) errors.deadline = 'The deadline cannot be in the past.';
  const slots = [...new Set((form.slots || []).filter(Boolean))].sort();
  if (slots.length === 0) errors.slots = 'Add at least one interview date.';
  else if (!form.id && slots.some((d) => d < todayIso())) errors.slots = 'Interview dates cannot be in the past.';
  if (!form.about || form.about.trim().length < 10) errors.about = 'Describe the company in at least 10 characters.';
  const lines = (t) => (t || '').split('\n').map((x) => x.trim()).filter(Boolean);
  if (lines(form.responsibilities).length === 0) errors.responsibilities = 'Add at least one responsibility.';
  if (lines(form.skills).length === 0) errors.skills = 'Add at least one skill.';
  if (Object.keys(errors).length) throw new ApiError(400, 'VALIDATION', 'Please fix the highlighted fields.', errors);
  const base = num(form.ctcBase);
  const bonus = num(form.ctcBonus);
  return {
    company: form.company.trim(), role: form.role.trim(), type: form.type, packageLpa: pkg,
    ctc: {
      base: Number.isNaN(base) ? pkg : base,
      bonus: Number.isNaN(bonus) ? 0 : bonus,
      other: +Math.max(0, pkg - (Number.isNaN(base) ? pkg : base) - (Number.isNaN(bonus) ? 0 : bonus)).toFixed(2),
    },
    minCgpa: cgpa, branches: form.branches, location: form.location, deadline: form.deadline,
    jobRole: form.jobRole, about: form.about.trim(), slots,
    jd: { responsibilities: lines(form.responsibilities), skills: lines(form.skills) },
  };
}

export async function createDrive(form) {
  await wait();
  requireSession('admin');
  const data = validateDrive(form);
  const db = load();
  if (db.drives.some((d) => d.company.toLowerCase() === data.company.toLowerCase() && d.role.toLowerCase() === data.role.toLowerCase())) {
    throw new ApiError(409, 'DUPLICATE', `A drive for ${data.company} – ${data.role} already exists.`);
  }
  const drive = { id: db.nextId.drive++, ...data, closedByOfficer: false };
  db.drives.push(drive);
  save(db);
  return drive;
}

export async function updateDrive(id, form) {
  await wait();
  requireSession('admin');
  const data = validateDrive({ ...form, id });
  const db = load();
  const d = db.drives.find((x) => x.id === Number(id));
  if (!d) throw new ApiError(404, 'NOT_FOUND', 'Drive not found.');
  Object.assign(d, data);
  save(db);
  return d;
}

export async function setDriveClosed(id, closed) {
  await wait(400);
  requireSession('admin');
  const db = load();
  const d = db.drives.find((x) => x.id === Number(id));
  if (!d) throw new ApiError(404, 'NOT_FOUND', 'Drive not found.');
  d.closedByOfficer = !!closed;
  save(db);
  return driveStats(db, d);
}

// A drive with applications cannot be deleted (like a foreign key in SQL); close it instead.
export async function deleteDrive(id) {
  await wait();
  requireSession('admin');
  const db = load();
  const d = db.drives.find((x) => x.id === Number(id));
  if (!d) throw new ApiError(404, 'NOT_FOUND', 'Drive not found.');
  const count = db.applications.filter((a) => a.driveId === d.id).length;
  if (count) throw new ApiError(409, 'HAS_APPLICATIONS', `${d.company} has ${count} application(s). Close the drive instead of deleting it.`);
  db.drives = db.drives.filter((x) => x.id !== d.id);
  save(db);
  return true;
}

// ---------- Admin: students ----------

function studentStats(db, s) {
  const apps = db.applications.filter((a) => a.studentId === s.id);
  const selected = apps.filter((a) => a.status === 'Offer accepted').map((a) => db.drives.find((d) => d.id === a.driveId));
  return {
    ...publicStudent(s),
    applications: apps.filter((a) => a.status !== 'Withdrawn').length,
    placed: s.currentOfferLpa != null,
    placedAt: selected.map((d) => d.company).join(', ') || null,
  };
}

export async function getStudents(filters = {}) {
  await wait();
  requireSession('admin');
  const db = load();
  let list = db.students.map((s) => studentStats(db, s));
  const q = (filters.search || '').trim().toLowerCase();
  if (q) list = list.filter((s) => s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q));
  if (filters.branch) list = list.filter((s) => s.branch === filters.branch);
  if (filters.placement === 'placed') list = list.filter((s) => s.placed);
  if (filters.placement === 'unplaced') list = list.filter((s) => !s.placed);
  return list.sort((a, b) => a.roll.localeCompare(b.roll));
}

export async function getStudentForAdmin(id) {
  await wait();
  requireSession('admin');
  const db = load();
  advanceStatuses(db);
  const s = db.students.find((x) => x.id === Number(id));
  if (!s) throw new ApiError(404, 'NOT_FOUND', 'Student not found.');
  const applications = db.applications.filter((a) => a.studentId === s.id).map((a) => withDrive(db, a))
    .sort((a, b) => b.appliedAt - a.appliedAt);
  const eligibleDrives = db.drives.filter((d) => eligibilityReasons(s, d).length === 0).map((d) => d.company);
  return { ...studentStats(db, s), applicationList: applications, eligibleDrives };
}

// ---------- Admin: dashboard ----------

export async function getDashboard() {
  await wait();
  requireSession('admin');
  const db = load();
  advanceStatuses(db);
  const drives = db.drives.map((d) => driveStats(db, d));
  const activeApps = db.applications.filter((a) => a.status !== 'Withdrawn');
  const placed = db.students.filter((s) => s.currentOfferLpa != null);
  const branches = [...new Set(db.students.map((s) => s.branch))].sort().map((branch) => {
    const all = db.students.filter((s) => s.branch === branch);
    const p = all.filter((s) => s.currentOfferLpa != null).length;
    return { branch, students: all.length, placed: p, percent: Math.round((p / all.length) * 100) };
  });
  const today = todayIso();
  const upcoming = drives.filter((d) => !d.closed && d.deadline >= today)
    .sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 5);
  const pending = activeApps.filter((a) => ['Applied', 'Under review'].includes(a.status)).length;
  const offers = activeApps.filter((a) => a.status === 'Offer accepted')
    .map((a) => db.drives.find((d) => d.id === a.driveId).packageLpa);
  return {
    openDrives: drives.filter((d) => !d.closed).length,
    totalDrives: drives.length,
    students: db.students.length,
    placed: placed.length,
    applications: activeApps.length,
    pending,
    highestOffer: offers.length ? Math.max(...offers) : 0,
    averageOffer: offers.length ? +(offers.reduce((x, y) => x + y, 0) / offers.length).toFixed(2) : 0,
    branches,
    upcoming,
  };
}

// ---------- Drive Day Live ----------
// On the day of a drive the officer runs rounds (aptitude, technical, HR...) in rooms.
// Each shortlisted student gets a token and moves through a queue per round:
//   waiting -> in-room -> cleared (next round's queue) or out.
// Clearing the last round makes an offer (application status "Selected").
// The officer screen, the student card and the hall screen all read the same data;
// other tabs update through the browser's "storage" event (later: server-sent events).

const LIVE_WAIT = 250; // live screens must feel instant
const shortName = (name) => { const [f, l] = name.split(' '); return l ? `${f} ${l[0]}.` : f; };

function liveDriveOr404(db, driveId) {
  const d = db.drives.find((x) => x.id === Number(driveId));
  if (!d) throw new ApiError(404, 'NOT_FOUND', 'Drive not found.');
  return d;
}

function requireLive(d) {
  if (!d.live || d.live.status !== 'live') throw new ApiError(409, 'NOT_LIVE', 'This drive day is not running.');
  return d.live;
}

function snapshot(live) {
  live.undo = JSON.stringify({ candidates: live.candidates, log: live.log });
}

function logLine(live, text) {
  live.log.unshift({ at: Date.now(), text });
  live.log = live.log.slice(0, 30);
}

// Turns the stored state into what screens need: queues, rooms, counts and wait estimates.
function liveView(db, d, { publicView = false } = {}) {
  const live = d.live;
  if (!live) return { driveId: d.id, company: d.company, role: d.role, status: 'none' };
  const person = (c) => {
    const s = db.students.find((x) => x.id === c.studentId) || { name: 'Unknown', roll: '-', branch: '-' };
    return {
      studentId: c.studentId, token: c.token, state: c.state, round: c.round, room: c.room,
      enteredAt: c.enteredAt, calledAt: c.calledAt,
      name: publicView ? shortName(s.name) : s.name, roll: publicView ? undefined : s.roll, branch: s.branch,
    };
  };
  const rounds = live.rounds.map((r, i) => {
    const here = live.candidates.filter((c) => c.round === i);
    const waiting = here.filter((c) => c.state === 'waiting').sort((a, b) => a.enteredAt - b.enteredAt).map(person);
    const passed = live.candidates.filter((c) => c.history.some((h) => h.round === i && h.result === 'cleared')).length;
    const failed = live.candidates.filter((c) => c.history.some((h) => h.round === i && h.result === 'out')).length;
    return {
      index: i, name: r.name, minutes: r.minutes,
      rooms: r.rooms.map((room) => {
        const c = live.candidates.find((x) => x.round === i && x.state === 'in-room' && x.room === room);
        return { name: room, current: c ? person(c) : null };
      }),
      waiting,
      entered: passed + failed + here.filter((c) => ['waiting', 'in-room'].includes(c.state)).length,
      cleared: passed,
      out: failed,
    };
  });
  const count = (st) => live.candidates.filter((c) => c.state === st).length;
  const done = live.candidates.flatMap((c) => c.history).length;
  const minutesSoFar = live.startedAt ? Math.max(1, ((live.endedAt || Date.now()) - live.startedAt) / 60000) : 0;
  return {
    driveId: d.id, company: d.company, role: d.role, packageLpa: d.packageLpa, location: d.location,
    status: live.status, date: live.date, startedAt: live.startedAt, endedAt: live.endedAt,
    announcement: live.announcement, rounds,
    totals: {
      candidates: live.candidates.length,
      active: count('waiting') + count('in-room'),
      inRoom: count('in-room'),
      selected: count('selected'),
      out: count('out'),
      notReached: count('not-reached'),
      interviewsPerHour: live.startedAt ? Math.round((done / minutesSoFar) * 60) : 0,
    },
    selected: live.candidates.filter((c) => c.state === 'selected').map(person),
    log: publicView ? [] : live.log.slice(0, 12),
    canUndo: !publicView && !!live.undo,
  };
}

// Cheap check for the sidebar's live dot: is a drive day running that matters to this user?
export function hasLiveDay() {
  const session = getSession();
  if (!session) return false;
  const db = load();
  return db.drives.some((d) => d.live && d.live.status === 'live'
    && (session.role === 'admin' || d.live.candidates.some((c) => c.studentId === session.userId)));
}

// Officer: every drive that has a day planned or shortlisted students waiting for one.
export async function getLiveDrivesForAdmin() {
  await wait(LIVE_WAIT);
  requireSession('admin');
  const db = load();
  return db.drives
    .map((d) => {
      const shortlisted = db.applications.filter((a) => a.driveId === d.id && a.status === 'Shortlisted').length;
      return {
        id: d.id, company: d.company, role: d.role, shortlisted,
        status: d.live ? d.live.status : 'none', date: d.live?.date || null,
        active: d.live ? d.live.candidates.filter((c) => ['waiting', 'in-room'].includes(c.state)).length : 0,
        selected: d.live ? d.live.candidates.filter((c) => c.state === 'selected').length : 0,
      };
    })
    .filter((d) => d.status !== 'none' || d.shortlisted > 0)
    .sort((a, b) => ['live', 'planned', 'none', 'ended'].indexOf(a.status) - ['live', 'planned', 'none', 'ended'].indexOf(b.status));
}

export async function getLiveControl(driveId) {
  await wait(LIVE_WAIT);
  requireSession('admin');
  const db = load();
  const d = liveDriveOr404(db, driveId);
  const view = liveView(db, d);
  view.shortlisted = db.applications
    .filter((a) => a.driveId === d.id && a.status === 'Shortlisted')
    .map((a) => { const s = db.students.find((x) => x.id === a.studentId); return { studentId: s.id, name: s.name, roll: s.roll, branch: s.branch }; });
  view.plan = d.live ? { date: d.live.date, rounds: d.live.rounds } : null;
  return view;
}

// Hall screen: no login, first names and tokens only.
export async function getLiveBoard(driveId) {
  await wait(LIVE_WAIT);
  const db = load();
  return liveView(db, liveDriveOr404(db, driveId), { publicView: true });
}

export async function planDay(driveId, { date, rounds }) {
  await wait(LIVE_WAIT);
  requireSession('admin');
  const errors = {};
  if (!date) errors.date = 'Choose the date of the drive day.';
  if (!rounds || rounds.length === 0) errors.rounds = 'Add at least one round.';
  (rounds || []).forEach((r, i) => {
    if (!r.name || !r.name.trim()) errors[`round-${i}`] = 'Give this round a name.';
    else if (!(Number(r.minutes) >= 1 && Number(r.minutes) <= 120)) errors[`round-${i}`] = 'Minutes per candidate must be 1 to 120.';
    else if (!r.rooms || r.rooms.length === 0) errors[`round-${i}`] = 'Add at least one room.';
  });
  if (Object.keys(errors).length) throw new ApiError(400, 'VALIDATION', 'Please fix the plan.', errors);
  const db = load();
  const d = liveDriveOr404(db, driveId);
  if (d.live && d.live.status !== 'planned') throw new ApiError(409, 'NOT_ALLOWED', 'The day has already started; its plan is locked.');
  d.live = {
    date, status: 'planned', candidates: [], announcement: '', startedAt: null, endedAt: null, undo: null, log: [],
    rounds: rounds.map((r) => ({ name: r.name.trim(), minutes: Number(r.minutes), rooms: r.rooms.map((x) => x.trim()).filter(Boolean) })),
  };
  save(db);
  return liveView(db, d);
}

export async function startDay(driveId) {
  await wait(LIVE_WAIT);
  requireSession('admin');
  const db = load();
  const d = liveDriveOr404(db, driveId);
  if (!d.live || d.live.status !== 'planned') throw new ApiError(409, 'NOT_ALLOWED', 'Plan the rounds before starting the day.');
  const apps = db.applications.filter((a) => a.driveId === d.id && a.status === 'Shortlisted');
  if (apps.length === 0) throw new ApiError(409, 'NO_CANDIDATES', 'No shortlisted students for this drive. Shortlist students first.');
  const now = Date.now();
  d.live.candidates = apps.map((a, i) => ({
    studentId: a.studentId, token: `${d.company[0].toUpperCase()}-${String(i + 1).padStart(3, '0')}`,
    round: 0, state: 'waiting', room: null, enteredAt: now + i, calledAt: null, history: [],
  }));
  d.live.status = 'live';
  d.live.startedAt = now;
  logLine(d.live, `Drive day started with ${apps.length} candidates`);
  save(db);
  return liveView(db, d);
}

export async function callNext(driveId, roundIndex, room) {
  await wait(LIVE_WAIT);
  requireSession('admin');
  const db = load();
  const d = liveDriveOr404(db, driveId);
  const live = requireLive(d);
  const r = live.rounds[roundIndex];
  if (!r || !r.rooms.includes(room)) throw new ApiError(404, 'NOT_FOUND', 'Room not found in this round.');
  if (live.candidates.some((c) => c.state === 'in-room' && c.room === room && c.round === roundIndex)) {
    throw new ApiError(409, 'ROOM_BUSY', `${room} already has a candidate. Mark them cleared or out first.`);
  }
  const next = live.candidates.filter((c) => c.round === roundIndex && c.state === 'waiting').sort((a, b) => a.enteredAt - b.enteredAt)[0];
  if (!next) throw new ApiError(409, 'QUEUE_EMPTY', `Nobody is waiting for ${r.name}.`);
  snapshot(live);
  next.state = 'in-room';
  next.room = room;
  next.calledAt = Date.now();
  logLine(live, `${next.token} called to ${room} (${r.name})`);
  save(db);
  return liveView(db, d);
}

export async function markResult(driveId, studentId, result) {
  await wait(LIVE_WAIT);
  requireSession('admin');
  if (!['cleared', 'out'].includes(result)) throw new ApiError(400, 'VALIDATION', 'Result must be cleared or out.');
  const db = load();
  const d = liveDriveOr404(db, driveId);
  const live = requireLive(d);
  const c = live.candidates.find((x) => x.studentId === Number(studentId));
  if (!c || c.state !== 'in-room') throw new ApiError(409, 'NOT_IN_ROOM', 'This candidate is not in a room.');
  snapshot(live);
  const round = live.rounds[c.round];
  const app = db.applications.find((a) => a.driveId === d.id && a.studentId === c.studentId);
  c.history.push({ round: c.round, result, at: Date.now() });
  c.room = null;
  c.calledAt = null;
  if (result === 'out') {
    c.state = 'out';
    if (app) app.status = 'Rejected';
    logLine(live, `${c.token} did not clear ${round.name}`);
  } else if (c.round === live.rounds.length - 1) {
    c.state = 'selected';
    if (app) app.status = 'Selected';
    logLine(live, `${c.token} cleared every round: offer made`);
  } else {
    c.round += 1;
    c.state = 'waiting';
    c.enteredAt = Date.now();
    logLine(live, `${c.token} cleared ${round.name}, now waiting for ${live.rounds[c.round].name}`);
  }
  save(db);
  return liveView(db, d);
}

export async function undoLast(driveId) {
  await wait(LIVE_WAIT);
  requireSession('admin');
  const db = load();
  const d = liveDriveOr404(db, driveId);
  const live = requireLive(d);
  if (!live.undo) throw new ApiError(409, 'NOTHING_TO_UNDO', 'Nothing to undo.');
  const before = JSON.parse(live.undo);
  // Put application statuses back for anyone whose result is being undone.
  for (const c of live.candidates) {
    const old = before.candidates.find((x) => x.studentId === c.studentId);
    if (old && ['out', 'selected'].includes(c.state) && !['out', 'selected'].includes(old.state)) {
      const app = db.applications.find((a) => a.driveId === d.id && a.studentId === c.studentId);
      if (app) app.status = 'Shortlisted';
    }
  }
  live.candidates = before.candidates;
  live.log = before.log;
  live.undo = null;
  logLine(live, 'Last action undone');
  save(db);
  return liveView(db, d);
}

export async function announce(driveId, text) {
  await wait(LIVE_WAIT);
  requireSession('admin');
  const t = (text || '').trim();
  if (t.length > 140) throw new ApiError(400, 'VALIDATION', 'Keep announcements under 140 characters.');
  const db = load();
  const d = liveDriveOr404(db, driveId);
  const live = requireLive(d);
  live.announcement = t;
  logLine(live, t ? `Announcement: ${t}` : 'Announcement cleared');
  save(db);
  return liveView(db, d);
}

export async function endDay(driveId) {
  await wait(LIVE_WAIT);
  requireSession('admin');
  const db = load();
  const d = liveDriveOr404(db, driveId);
  const live = requireLive(d);
  if (live.candidates.some((c) => c.state === 'in-room')) {
    throw new ApiError(409, 'ROOMS_BUSY', 'Some candidates are still in rooms. Record their results first.');
  }
  for (const c of live.candidates) if (c.state === 'waiting') c.state = 'not-reached';
  live.status = 'ended';
  live.endedAt = Date.now();
  live.undo = null;
  logLine(live, 'Drive day ended');
  save(db);
  return liveView(db, d);
}

// Student: my drive days (today's live ones first). Position and wait time are estimates:
// people ahead of me / rooms running x minutes per candidate.
export async function getMyLive() {
  await wait(LIVE_WAIT);
  const session = requireSession('student');
  const db = load();
  return db.drives
    .filter((d) => d.live && d.live.status !== 'planned' && d.live.candidates.some((c) => c.studentId === session.userId))
    .map((d) => {
      const view = liveView(db, d, { publicView: true });
      const c = d.live.candidates.find((x) => x.studentId === session.userId);
      const round = d.live.rounds[c.round];
      let position = null;
      let etaMinutes = null;
      if (c.state === 'waiting') {
        const queue = view.rounds[c.round].waiting;
        position = queue.findIndex((x) => x.studentId === c.studentId) + 1;
        etaMinutes = Math.ceil(position / round.rooms.length) * round.minutes;
      }
      return {
        ...view,
        me: {
          token: c.token, state: c.state, roundIndex: c.round, roundName: round.name, room: c.room,
          position, etaMinutes, roomsRunning: round.rooms.length,
          history: c.history.map((h) => ({ ...h, roundName: d.live.rounds[h.round].name })),
        },
      };
    })
    .sort((a, b) => (a.status === 'live' ? -1 : 1) - (b.status === 'live' ? -1 : 1));
}

// ---------- Test support ----------

export function resetData() {
  localStorage.removeItem(DB_KEY);
  logout();
  load();
}
