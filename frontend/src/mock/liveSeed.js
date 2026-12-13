// Seed for Drive Day Live: a Cognizant drive happening today, already in progress,
// so the control room, the hall screen and the student card all have something to show.
// Built at seed time because queue times are relative to "now".

const FIRST = ['Ishaan', 'Kavya', 'Aditya', 'Sneha', 'Yash', 'Pooja', 'Nikhil', 'Riya', 'Harsh', 'Tanvi',
  'Siddharth', 'Neha', 'Manav', 'Shruti', 'Varun', 'Anjali', 'Kunal', 'Isha', 'Dev', 'Simran'];
const LAST = ['Mehta', 'Joshi', 'Reddy', 'Kulkarni', 'Bansal', 'Pillai', 'Chauhan', 'Das', 'Malhotra', 'Shetty',
  'Menon', 'Saxena', 'Arora', 'Bhat', 'Kapoor', 'Mishra', 'Patel', 'Ghosh', 'Yadav', 'Sinha'];
const BRANCH = ['CSE', 'IT', 'ECE', 'CSE', 'IT'];

export function extraStudents() {
  return FIRST.map((first, i) => {
    const branch = BRANCH[i % BRANCH.length];
    const n = String(60 + i).padStart(3, '0');
    return {
      id: 11 + i, name: `${first} ${LAST[i]}`, email: `${first.toLowerCase()}@student.test`, password: 'Test@1234',
      phone: `98765${String(10011 + i).slice(-5)}`, roll: `22${branch}${n}`, branch,
      cgpa: +(6.6 + ((i * 7) % 30) / 10).toFixed(1), backlogs: 0, gender: i % 2 ? 'Female' : 'Male',
      roles: ['Developer'], currentOfferLpa: null, preferences: [],
    };
  });
}

export const LIVE_DRIVE_ID = 13;

export function liveDrive(today) {
  return {
    id: LIVE_DRIVE_ID, company: 'Cognizant', slots: [today], role: 'Programmer Analyst Trainee', type: 'Full-time', packageLpa: 4.0,
    ctc: { base: 3.6, bonus: 0.2, other: 0.2 }, minCgpa: 6.0, branches: ['CSE', 'IT', 'ECE'],
    location: 'Chennai', deadline: '2026-12-08', jobRole: 'Developer',
    about: 'IT services and consulting company. Campus drive held on site.',
    jd: { responsibilities: ['Build and test enterprise applications', 'Work in agile teams'], skills: ['Java', 'SQL', 'Communication'] },
  };
}

// Candidate order: Aarav (1), Rohan (5), Diya (2), Sara (8), then the 20 extra students.
const ORDER = [1, 5, 2, 8, ...Array.from({ length: 20 }, (_, i) => 11 + i)];

export function liveApplications(today, now) {
  return ORDER.map((studentId, i) => ({
    id: 100 + i, studentId, driveId: LIVE_DRIVE_ID, status: 'Shortlisted',
    appliedAt: now - (10 - (i % 5)) * 86400000, slot: today, resume: 'resume.pdf',
  }));
}

export function liveDay(today, now) {
  const min = (m) => now - m * 60000;
  const rounds = [
    { name: 'Aptitude test', minutes: 5, rooms: ['Lab 1', 'Lab 2'] },
    { name: 'Technical interview', minutes: 15, rooms: ['Room 204', 'Room 205', 'Room 206'] },
    { name: 'HR interview', minutes: 10, rooms: ['Room 210'] },
  ];
  // Where each candidate is right now (index into ORDER).
  const plan = {
    outAptitude: [9, 13, 16, 19, 22, 23],
    inTech: { 4: 'Room 204', 10: 'Room 205', 14: 'Room 206' },
    techWaiting: [6, 2, 0, 7, 11, 15, 17, 20, 3, 18],           // queue order: Aarav (0) is 3rd
    outTech: [5, 8, 21],
    inHr: { 1: 'Room 210' },                                    // Rohan is in HR right now
    hrWaiting: [12],
  };
  const candidates = ORDER.map((studentId, i) => {
    const c = { studentId, token: `C-${String(i + 1).padStart(3, '0')}`, round: 0, state: 'waiting', room: null,
      enteredAt: min(200), calledAt: null, history: [] };
    const passApt = () => c.history.push({ round: 0, result: 'cleared', at: min(150 - i) });
    if (plan.outAptitude.includes(i)) {
      c.state = 'out'; c.history.push({ round: 0, result: 'out', at: min(150 - i) });
    } else if (plan.inTech[i]) {
      passApt(); c.round = 1; c.state = 'in-room'; c.room = plan.inTech[i]; c.enteredAt = min(120); c.calledAt = min(4 + i % 6);
    } else if (plan.techWaiting.includes(i)) {
      passApt(); c.round = 1; c.enteredAt = min(110 - plan.techWaiting.indexOf(i) * 4);
    } else if (plan.outTech.includes(i)) {
      passApt(); c.round = 1; c.state = 'out'; c.history.push({ round: 1, result: 'out', at: min(60 - i) });
    } else if (plan.inHr[i] || plan.hrWaiting.includes(i)) {
      passApt(); c.history.push({ round: 1, result: 'cleared', at: min(40) });
      c.round = 2; c.enteredAt = min(40);
      if (plan.inHr[i]) { c.state = 'in-room'; c.room = plan.inHr[i]; c.calledAt = min(3); }
    }
    return c;
  });
  return {
    date: today, status: 'live', rounds, candidates,
    announcement: 'Lunch for candidates is in the cafeteria until 2:00 pm.',
    startedAt: min(210), endedAt: null, undo: null,
    log: [
      { at: min(3), text: 'C-002 called to Room 210 (HR interview)' },
      { at: min(5), text: 'C-005 called to Room 204 (Technical interview)' },
      { at: min(40), text: 'C-002 and C-013 cleared Technical interview' },
    ],
  };
}
