// Seed data for the mock API. Copied into localStorage on first load and on "Reset demo data".
// Test logins are listed in README.md.

export const BRANCHES = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];
export const ROLES = ['Developer', 'QA / Testing', 'Data Analyst', 'DevOps', 'Support'];
export const LOCATIONS = ['Noida', 'Chennai', 'Bengaluru', 'Pune', 'Hyderabad', 'Remote'];

export const seedStudents = [
  {
    id: 1, name: 'Aarav Sharma', email: 'aarav@student.test', password: 'Test@1234', phone: '9876500001',
    roll: '22CSE001', branch: 'CSE', cgpa: 8.2, backlogs: 0, gender: 'Male',
    roles: ['Developer', 'QA / Testing'], currentOfferLpa: null, preferences: [],
  },
  {
    id: 2, name: 'Diya Verma', email: 'diya@student.test', password: 'Test@1234', phone: '9876500002',
    roll: '22ECE014', branch: 'ECE', cgpa: 6.8, backlogs: 0, gender: 'Female',
    roles: ['QA / Testing'], currentOfferLpa: null, preferences: [],
  },
  {
    id: 3, name: 'Kabir Singh', email: 'kabir@student.test', password: 'Test@1234', phone: '9876500003',
    roll: '22IT022', branch: 'IT', cgpa: 7.9, backlogs: 2, gender: 'Male',
    roles: ['DevOps'], currentOfferLpa: null, preferences: [],
  },
  {
    id: 4, name: 'Meera Iyer', email: 'meera@student.test', password: 'Test@1234', phone: '9876500004',
    roll: '22CSE037', branch: 'CSE', cgpa: 9.1, backlogs: 0, gender: 'Female',
    roles: ['Developer', 'Data Analyst'], currentOfferLpa: 8, preferences: [],
  },
  {
    id: 5, name: 'Rohan Gupta', email: 'rohan@student.test', password: 'Test@1234', phone: '9876500005',
    roll: '22CSE052', branch: 'CSE', cgpa: 7.0, backlogs: 0, gender: 'Male',
    roles: ['QA / Testing'], currentOfferLpa: null, preferences: [],
  },
  {
    id: 6, name: 'Ananya Rao', email: 'ananya@student.test', password: 'Test@1234', phone: '9876500006',
    roll: '22IT008', branch: 'IT', cgpa: 8.7, backlogs: 0, gender: 'Female',
    roles: ['Developer', 'DevOps'], currentOfferLpa: 4.5, preferences: [],
  },
  {
    id: 7, name: 'Vikram Nair', email: 'vikram@student.test', password: 'Test@1234', phone: '9876500007',
    roll: '22MECH019', branch: 'MECH', cgpa: 7.4, backlogs: 0, gender: 'Male',
    roles: ['Support'], currentOfferLpa: null, preferences: [],
  },
  {
    id: 8, name: 'Sara Khan', email: 'sara@student.test', password: 'Test@1234', phone: '9876500008',
    roll: '22ECE031', branch: 'ECE', cgpa: 8.0, backlogs: 0, gender: 'Female',
    roles: ['Data Analyst'], currentOfferLpa: null, preferences: [],
  },
  {
    id: 9, name: 'Arjun Mehta', email: 'arjun@student.test', password: 'Test@1234', phone: '9876500009',
    roll: '22EEE011', branch: 'EEE', cgpa: 6.9, backlogs: 1, gender: 'Male',
    roles: ['Support'], currentOfferLpa: null, preferences: [],
  },
  {
    id: 10, name: 'Priya Das', email: 'priya@student.test', password: 'Test@1234', phone: '9876500010',
    roll: '22CIVIL004', branch: 'CIVIL', cgpa: 7.8, backlogs: 0, gender: 'Female',
    roles: ['Support'], currentOfferLpa: null, preferences: [],
  },
];

export const seedAdmins = [
  { id: 100, name: 'Placement Officer', email: 'admin@placement.test', password: 'Admin@1234' },
];

const jd = (responsibilities, skills) => ({ responsibilities, skills });

export const seedDrives = [
  { id: 1, company: 'HCLTech', slots: ['2027-01-08', '2027-01-22', '2027-01-23'], role: 'Graduate Engineer Trainee', type: 'Full-time', packageLpa: 4.5,
    ctc: { base: 3.8, bonus: 0.4, other: 0.3 }, minCgpa: 6.5, branches: ['CSE', 'IT', 'ECE', 'EEE'],
    location: 'Noida', deadline: '2027-01-20', jobRole: 'QA / Testing',
    about: 'Global IT services company working on engineering and cloud for large enterprises.',
    jd: jd(['Write and run manual and automated test cases', 'Work with developers to fix defects', 'Maintain Selenium test suites'],
      ['Core Java', 'SQL', 'Selenium WebDriver', 'TestNG']) },
  { id: 2, company: 'Infosys', slots: ['2027-01-18', '2027-01-19'], role: 'Systems Engineer', type: 'Full-time', packageLpa: 3.6,
    ctc: { base: 3.2, bonus: 0.2, other: 0.2 }, minCgpa: 6.0, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'],
    location: 'Bengaluru', deadline: '2027-01-15', jobRole: 'Developer',
    about: 'Consulting and IT services company with a large training campus in Mysuru.',
    jd: jd(['Build and maintain business applications', 'Write unit tests'], ['Java or Python', 'SQL', 'Problem solving']) },
  { id: 3, company: 'Zoho', slots: ['2027-01-12', '2027-01-13'], role: 'Member Technical Staff', type: 'Full-time', packageLpa: 8.0,
    ctc: { base: 6.8, bonus: 0.8, other: 0.4 }, minCgpa: 7.5, branches: ['CSE', 'IT'],
    location: 'Chennai', deadline: '2027-01-10', jobRole: 'Developer',
    about: 'Product company building business software used in 150+ countries.',
    jd: jd(['Design and build product features', 'Own features from design to release'], ['Data structures', 'Java', 'JavaScript']) },
  { id: 4, company: 'TCS', slots: ['2026-12-05'], role: 'Ninja Developer', type: 'Full-time', packageLpa: 3.4,
    ctc: { base: 3.0, bonus: 0.2, other: 0.2 }, minCgpa: 6.0, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'],
    location: 'Pune', deadline: '2026-12-01', jobRole: 'Developer',
    about: 'IT services and consulting company.',
    jd: jd(['Develop and support client applications'], ['Any programming language', 'SQL']) },
  { id: 5, company: 'Wipro', slots: ['2027-02-08', '2027-02-09'], role: 'Project Engineer', type: 'Full-time', packageLpa: 3.5,
    ctc: { base: 3.1, bonus: 0.2, other: 0.2 }, minCgpa: 6.0, branches: ['CSE', 'IT', 'ECE'],
    location: 'Hyderabad', deadline: '2027-02-05', jobRole: 'Support',
    about: 'IT services company with consulting and business process services.',
    jd: jd(['Support and enhance client systems', 'Handle production tickets'], ['Java', 'Linux basics', 'Communication']) },
  { id: 6, company: 'Freshworks', slots: ['2027-01-27', '2027-01-28'], role: 'QA Engineer Intern', type: 'Internship', packageLpa: 4.8,
    ctc: { base: 4.8, bonus: 0, other: 0 }, minCgpa: 7.0, branches: ['CSE', 'IT', 'ECE'],
    location: 'Chennai', deadline: '2027-01-25', jobRole: 'QA / Testing',
    about: 'SaaS company making customer service and IT service software.',
    jd: jd(['Automate regression tests', 'Report and track bugs'], ['Selenium', 'Java', 'API testing basics']) },
  { id: 7, company: 'Accenture', slots: ['2027-02-02', '2027-02-03'], role: 'Associate Software Engineer', type: 'Full-time', packageLpa: 4.5,
    ctc: { base: 3.9, bonus: 0.3, other: 0.3 }, minCgpa: 6.5, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH'],
    location: 'Bengaluru', deadline: '2027-01-30', jobRole: 'Developer',
    about: 'Professional services company in technology and consulting.',
    jd: jd(['Build features for client projects', 'Write clean, tested code'], ['OOP', 'SQL', 'Git']) },
  { id: 8, company: 'Mu Sigma', slots: ['2027-02-12', '2027-02-13'], role: 'Decision Scientist', type: 'Full-time', packageLpa: 5.5,
    ctc: { base: 4.6, bonus: 0.6, other: 0.3 }, minCgpa: 7.0, branches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'],
    location: 'Bengaluru', deadline: '2027-02-10', jobRole: 'Data Analyst',
    about: 'Analytics company helping businesses make decisions from data.',
    jd: jd(['Analyse data and present findings', 'Write SQL queries and reports'], ['SQL', 'Excel', 'Statistics']) },
  { id: 9, company: 'Razorpay', slots: ['2027-01-20', '2027-01-21'], role: 'SDE Intern', type: 'Internship', packageLpa: 12,
    ctc: { base: 12, bonus: 0, other: 0 }, minCgpa: 8.0, branches: ['CSE', 'IT'],
    location: 'Bengaluru', deadline: '2027-01-18', jobRole: 'Developer',
    about: 'Payments company for Indian businesses.',
    jd: jd(['Build backend services', 'Write tests and docs'], ['Java or Go', 'Data structures', 'SQL']) },
  { id: 10, company: 'Capgemini', slots: ['2027-02-17', '2027-02-18'], role: 'Analyst', type: 'Full-time', packageLpa: 4.0,
    ctc: { base: 3.5, bonus: 0.3, other: 0.2 }, minCgpa: 6.0, branches: ['CSE', 'IT', 'ECE', 'EEE'],
    location: 'Remote', deadline: '2027-02-15', jobRole: 'QA / Testing',
    about: 'Consulting, technology and engineering services company.',
    jd: jd(['Test web applications', 'Write test cases and reports'], ['Manual testing', 'SQL', 'Selenium basics']) },
  { id: 11, company: 'Juspay', slots: ['2027-01-30', '2027-01-31'], role: 'DevOps Engineer', type: 'Full-time', packageLpa: 10,
    ctc: { base: 8.5, bonus: 1, other: 0.5 }, minCgpa: 7.5, branches: ['CSE', 'IT', 'ECE'],
    location: 'Bengaluru', deadline: '2027-01-28', jobRole: 'DevOps',
    about: 'Payments technology company.',
    jd: jd(['Run CI/CD pipelines', 'Monitor production systems'], ['Linux', 'Docker', 'Jenkins']) },
  { id: 12, company: 'L&T Technology', slots: ['2027-02-04', '2027-02-05'], role: 'Graduate Engineer', type: 'Full-time', packageLpa: 4.2,
    ctc: { base: 3.7, bonus: 0.3, other: 0.2 }, minCgpa: 6.5, branches: ['MECH', 'CIVIL', 'EEE', 'ECE'],
    location: 'Chennai', deadline: '2027-02-01', jobRole: 'Support',
    about: 'Engineering services company.',
    jd: jd(['Support engineering design projects'], ['CAD basics', 'Engineering fundamentals']) },
];

// Application status flow:
// Applied -> Under review (automatic after a few seconds)
// -> Shortlisted / Rejected (officer) -> Selected (officer makes an offer)
// -> Offer accepted / Offer declined (student). A student can withdraw before an offer.
export const seedApplications = [
  { id: 1, studentId: 4, driveId: 3, status: 'Offer accepted', appliedAt: Date.parse('2026-11-20T10:00:00'), slot: '2026-12-02', resume: 'meera_resume.pdf' },
  { id: 2, studentId: 1, driveId: 2, status: 'Under review', appliedAt: Date.parse('2026-12-05T09:30:00'), slot: '2027-01-08', resume: 'aarav_resume.pdf' },
  { id: 3, studentId: 1, driveId: 7, status: 'Shortlisted', appliedAt: Date.parse('2026-12-07T11:00:00'), slot: '2027-01-12', resume: 'aarav_resume.pdf' },
  { id: 4, studentId: 1, driveId: 10, status: 'Under review', appliedAt: Date.parse('2026-12-09T16:15:00'), slot: '2027-01-14', resume: 'aarav_resume.pdf' },
  { id: 6, studentId: 6, driveId: 1, status: 'Offer accepted', appliedAt: Date.parse('2026-11-25T10:00:00'), slot: '2026-12-04', resume: 'ananya_resume.pdf' },
  { id: 7, studentId: 5, driveId: 1, status: 'Shortlisted', appliedAt: Date.parse('2026-12-08T10:00:00'), slot: '2027-01-09', resume: 'rohan_resume.pdf' },
  { id: 8, studentId: 8, driveId: 8, status: 'Selected', appliedAt: Date.parse('2026-12-10T14:00:00'), slot: '2027-01-15', resume: 'sara_resume.pdf' },
  { id: 9, studentId: 7, driveId: 12, status: 'Rejected', appliedAt: Date.parse('2026-12-03T09:00:00'), slot: '2027-01-05', resume: 'vikram_resume.pdf' },
  { id: 5, studentId: 2, driveId: 2, status: 'Under review', appliedAt: Date.parse('2026-12-06T12:00:00'), slot: '2027-01-08', resume: 'diya_resume.pdf' },
];
