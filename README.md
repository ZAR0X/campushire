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
| Placement officer | `admin@placement.test` | `Admin@1234` | admin page |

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
