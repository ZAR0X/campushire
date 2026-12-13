# CampusHire placement portal (frontend)

React frontend with a mock API. Selenium tests run against it now; the Java backend replaces the mock later.

## Run
```bash
cd placement-portal
npm install
npm run dev
```
Open http://localhost:5173

## Test logins (demo data only)
| Who | Email | Password | Why this user |
|---|---|---|---|
| Student, eligible | `aarav@student.test` | `Test@1234` | CSE, CGPA 8.2, no backlogs |
| Student, low CGPA | `diya@student.test` | `Test@1234` | CGPA 6.8, fails drives with a 7.0+ cutoff |
| Student, backlogs | `kabir@student.test` | `Test@1234` | 2 backlogs, not eligible anywhere |
| Student, already placed | `meera@student.test` | `Test@1234` | 8 LPA offer, so only drives of 12 LPA or more |
| Student, CGPA exactly 7.0 | `rohan@student.test` | `Test@1234` | boundary case for 7.0 cutoffs |
| Placement officer | `admin@placement.test` | `Admin@1234` | all `/admin` pages |

Five more students (Ananya, Vikram, Sara, Arjun, Priya) fill the officer's lists. Their passwords are the same.

## Pages
| Who | Page | URL |
|---|---|---|
| Everyone | Login, Register | `/login`, `/register` |
| Everyone | Company profile (opens in a new tab) | `/company/<id>` |
| Student | Drives list | `/drives` |
| Student | Drive details and apply | `/drives/<id>` |
| Student | My applications and preference ranking | `/applications` |
| Student | Profile | `/profile` |
| Officer | Dashboard | `/admin` |
| Officer | All drives: close, reopen, delete | `/admin/drives` |
| Officer | New drive / edit criteria | `/admin/drives/new`, `/admin/drives/<id>/edit` |
| Officer | One drive: applicants, eligible students who have not applied | `/admin/drives/<id>` |
| Officer | All applications: shortlist, reject, select | `/admin/applications` |
| Officer | All students | `/admin/students` |
| Officer | One student: correct CGPA and backlogs | `/admin/students/<id>` |

## Who can do what
| Action | Student | Officer |
|---|---|---|
| See open drives, apply, withdraw, rank preferences | ✓ | |
| See own profile and placement rules | ✓ | |
| Post a drive and set its criteria (CGPA, branches, package, deadline) | | ✓ |
| Edit, close, reopen or delete a drive (delete only if nobody applied) | | ✓ |
| See every application; shortlist, reject or select | | ✓ |
| See every student; correct CGPA and backlogs | | ✓ |

## Reset data between tests
Open `http://localhost:5173/reset`, or click **Reset demo data** on the login page.
Data is stored in the browser's localStorage, so one test's apply or withdraw changes the next test unless you reset.

## Rules the app checks (good test cases)
| Rule | Boundary values to test |
|---|---|
| CGPA must be ≥ the drive's cutoff | cutoff 7.0 → 6.99 fails, 7.00 passes |
| Active backlogs must be 0 | 0 passes, 1 fails |
| Branch must be on the drive's list | ECE on Zoho (CSE, IT only) fails |
| Placed students: new package ≥ 1.5 × current offer | Meera (8 LPA) → Razorpay 12 LPA passes (exactly 1.5×), Juspay 10 LPA fails |
| Applications close after the deadline | TCS deadline 2026-12-01 is closed |
| The officer can close a drive early | closed drives cannot be applied to |
| A drive with applications cannot be deleted | HCLTech delete is refused |
| New drive: CGPA 0–10, at least 1 branch, deadline not in the past, no duplicate company + role | |
| No two interviews on the same date | Aarav has Infosys on 2027-01-08 → another drive on that date fails |
| No duplicate application | applying twice to the same drive fails |
| Register: roll number format `22CSE045`, CGPA 0–10, password ≥ 8 characters | |

## Project structure
```
src/
  api/api.js        mock API: the only file that changes when the backend is ready
  mock/data.js      seed data
  pages/            one file per page
  components/       nav, toast
LOCATORS.md         every element id for Selenium
```

## Connecting the Java backend later
Replace the body of each function in `src/api/api.js` with a `fetch()` call to the matching endpoint. Keep the function names and return shapes the same, so pages and tests do not change.
