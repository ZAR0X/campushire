# CampusHire API

The contract between the frontend (`frontend/src/api/api.js`) and the Spring Boot backend.
Every row maps one `api.js` function to one endpoint. The backend must return the same JSON shapes the mock returns today, so the pages and the Selenium tests do not change when `api.js` switches to `fetch()`.

Status: **planned**. Change this file in the same commit as the endpoint when a design changes.

## Conventions

| Topic | Rule |
|---|---|
| Base URL | `http://localhost:8080/api` |
| Format | JSON in and out (`Content-Type: application/json`) |
| Login | `POST /api/auth/login` returns a JWT. Send it on every other call: `Authorization: Bearer <token>` |
| Roles | `student` and `admin` (the placement officer). `/api/admin/**` is admin only, `/api/me/**` is student only, `/api/public/**` needs no login |
| Dates | `yyyy-MM-dd` strings, for example `2027-01-08` (deadlines, interview slots, drive day date) |
| Times | milliseconds since 1970 as numbers, for example `appliedAt`, `startedAt` (same as the mock's `Date.now()`) |
| Statuses | exact strings, including spaces and case: `Applied`, `Under review`, `Shortlisted`, `Rejected`, `Selected`, `Offer accepted`, `Offer declined`, `Withdrawn` |
| Passwords | stored as BCrypt hashes, never returned in any response |
| CORS | allow `http://localhost:5173` (the Vite dev server) |

### Errors
Every error has the same body, matching the mock's `ApiError`:
```json
{ "status": 409, "code": "SLOT_CLASH", "message": "You already have an interview with Infosys on 2027-01-08.", "reasons": [] }
```
- `reasons` is a **list of strings** for `NOT_ELIGIBLE` (one line per failed rule).
- `reasons` is an **object of field → message** for `VALIDATION` errors on forms, for example `{ "email": "Enter a valid email.", "cgpa": "CGPA must be between 0 and 10." }`. The pages show these next to the fields.
- Otherwise `reasons` is an empty list.

| HTTP | Codes used |
|---|---|
| 400 | `VALIDATION` |
| 401 | `UNAUTHORIZED` (no or bad token), `BAD_CREDENTIALS` (wrong email or password) |
| 403 | `FORBIDDEN` (wrong role), `NOT_ELIGIBLE` |
| 404 | `NOT_FOUND` |
| 409 | `DUPLICATE`, `WITHDRAWN`, `SLOT_CLASH`, `NOT_ALLOWED`, `HAS_APPLICATIONS`, `NOT_LIVE`, `NO_CANDIDATES`, `ROOM_BUSY`, `QUEUE_EMPTY`, `NOT_IN_ROOM`, `NOTHING_TO_UNDO`, `ROOMS_BUSY` |

## Endpoints

### Auth (public)
| api.js | Method | Path | Body | Returns |
|---|---|---|---|---|
| `login(email, password, remember)` | POST | `/api/auth/login` | `{ email, password }` | `{ token, userId, role, name }` |
| `register(form)` | POST | `/api/auth/register` | `{ name, email, phone, password, confirmPassword, roll, branch, cgpa, backlogs, gender, roles[], resumeName, terms }` | 201, Student |

`remember` stays in the browser: the frontend decides whether to keep the token in localStorage or sessionStorage. `logout()` only deletes the token in the browser (no endpoint).

### Drives (any logged-in user)
| api.js | Method | Path | Query or body | Returns |
|---|---|---|---|---|
| `getDrives(filters)` | GET | `/api/drives` | `?search=&branch=&type=&locations=Pune,Chennai&eligibleOnly=true&sortBy=company\|package\|cgpa\|deadline&sortDir=asc\|desc` | Drive[] with `closed`, `eligible`, `myStatus` |
| `getDrive(id)` | GET | `/api/drives/{id}` | | Drive with `closed`, `checks[]`, `reasons[]`, `application` |
| `getCompany(driveId)` | GET | `/api/public/companies/{driveId}` | | Drive (public: opens in a new tab) |

For an admin, `eligible` and `myStatus` are `null`, and `checks`, `reasons` are empty.

### Student: applications and offers
| api.js | Method | Path | Body | Returns |
|---|---|---|---|---|
| `apply(driveId, {...})` | POST | `/api/drives/{id}/applications` | `{ slot, resume, jdRead }` | 201, Application |
| `getMyApplications()` | GET | `/api/me/applications` | | ApplicationWithDrive[], newest first |
| `withdraw(applicationId, reason)` | POST | `/api/me/applications/{id}/withdraw` | `{ reason }` | ApplicationWithDrive |
| `acceptOffer(applicationId)` | POST | `/api/me/applications/{id}/accept` | | `{ company, packageLpa, affected[] }` |
| `declineOffer(applicationId)` | POST | `/api/me/applications/{id}/decline` | | ApplicationWithDrive |
| `savePreferences(driveIds)` | PUT | `/api/me/preferences` | `{ driveIds: [] }` | number[] |

Apply checks, in this order: drive exists (404), withdrew earlier (409 `WITHDRAWN`), applied already (409 `DUPLICATE`), eligibility rules (403 `NOT_ELIGIBLE` with `reasons`), `jdRead` true, `slot` given and one of the drive's `slots` (400), no other active interview on that date (409 `SLOT_CLASH`).
Withdraw is allowed only while the status is `Applied`, `Under review` or `Shortlisted`.
Accepting an offer runs in **one transaction**: other `Selected` offers become `Offer declined`, and pending applications below 1.5 × the accepted package become `Withdrawn`.

### Student: profile and home
| api.js | Method | Path | Body | Returns |
|---|---|---|---|---|
| `getProfile()` | GET | `/api/me/profile` | | Student |
| `updateProfile({...})` | PUT | `/api/me/profile` | `{ phone, roles[], resume }` | Student |
| `changePassword({...})` | PUT | `/api/me/password` | `{ current, next, confirm }` | 204 |
| `getStudentHome()` | GET | `/api/me/home` | | `{ student, counts: { active, shortlisted, offers, eligibleDrives }, pendingOffers[], nextInterview, closingSoon[] }` |

### Officer: dashboard, drives, applications, students
| api.js | Method | Path | Query or body | Returns |
|---|---|---|---|---|
| `getDashboard()` | GET | `/api/admin/dashboard` | | `{ openDrives, totalDrives, students, placed, applications, pending, highestOffer, averageOffer, branches[], upcoming[] }` |
| `getAllDrivesForAdmin(filters)` | GET | `/api/admin/drives` | `?search=&state=open\|closed` | DriveStats[] |
| `getDriveForAdmin(id)` | GET | `/api/admin/drives/{id}` | | DriveStats with `applicants[]`, `eligibleNotApplied[]` |
| `createDrive(form)` | POST | `/api/admin/drives` | DriveForm | 201, Drive |
| `updateDrive(id, form)` | PUT | `/api/admin/drives/{id}` | DriveForm | Drive |
| `setDriveClosed(id, closed)` | PATCH | `/api/admin/drives/{id}/closed` | `{ closed: true }` | DriveStats |
| `deleteDrive(id)` | DELETE | `/api/admin/drives/{id}` | | 204, or 409 `HAS_APPLICATIONS` |
| `getAllApplications(filters)` | GET | `/api/admin/applications` | `?driveId=&status=` | ApplicationWithDrive + `studentName, roll, branch, cgpa, backlogs` |
| `setStatus(applicationIds, status)` | PATCH | `/api/admin/applications/status` | `{ applicationIds: [], status: "Shortlisted"\|"Rejected"\|"Selected" }` | `{ updated: n }` |
| `getStudents(filters)` | GET | `/api/admin/students` | `?search=&branch=&placement=placed\|unplaced` | StudentStats[] |
| `getStudentForAdmin(id)` | GET | `/api/admin/students/{id}` | | StudentStats with `applicationList[]`, `eligibleDrives[]` |
| `updateStudent(id, {...})` | PATCH | `/api/admin/students/{id}` | `{ cgpa?, backlogs? }` | Student |

`updateStudentCgpa(id, cgpa)` uses the same endpoint with only `cgpa`.
`setStatus` is all or nothing: if one application is final (`Withdrawn`, `Offer accepted`, `Offer declined`), nothing changes and the call returns 409.
`createDrive` returns 409 `DUPLICATE` when the same company + role already exists.

### Drive Day Live
| api.js | Method | Path | Body | Returns |
|---|---|---|---|---|
| `getLiveDrivesForAdmin()` | GET | `/api/admin/live` | | `[{ id, company, role, shortlisted, status, date, active, selected }]` |
| `getLiveControl(driveId)` | GET | `/api/admin/live/{driveId}` | | LiveView with `shortlisted[]`, `plan` |
| `planDay(driveId, {...})` | PUT | `/api/admin/live/{driveId}/plan` | `{ date, rounds: [{ name, minutes, rooms[] }] }` | LiveView |
| `startDay(driveId)` | POST | `/api/admin/live/{driveId}/start` | | LiveView |
| `callNext(driveId, roundIndex, room)` | POST | `/api/admin/live/{driveId}/call-next` | `{ roundIndex, room }` | LiveView |
| `markResult(driveId, studentId, result)` | POST | `/api/admin/live/{driveId}/result` | `{ studentId, result: "cleared"\|"out" }` | LiveView |
| `undoLast(driveId)` | POST | `/api/admin/live/{driveId}/undo` | | LiveView |
| `announce(driveId, text)` | PUT | `/api/admin/live/{driveId}/announcement` | `{ text }` (max 140 characters, empty clears it) | LiveView |
| `endDay(driveId)` | POST | `/api/admin/live/{driveId}/end` | | LiveView |
| `getMyLive()` | GET | `/api/me/live` | | (LiveView + `me`)[], live days first |
| `getLiveBoard(driveId)` | GET | `/api/public/board/{driveId}` | | LiveView, public version |
| `hasLiveDay()` | GET | `/api/live/active` | | `{ active: true }` |

`markResult` also updates the application: `out` sets it to `Rejected`; clearing the last round sets it to `Selected`. `undoLast` puts those statuses back to `Shortlisted`.
The public board shows first name + last initial, no roll numbers, no log.

#### Live updates (server-sent events)
| Method | Path | Sends |
|---|---|---|
| GET | `/api/public/live/{driveId}/stream` | `text/event-stream`; event `changed` after every live action on that drive |

The browser's `EventSource` cannot send an `Authorization` header, so the stream is public and carries **no data**, only the signal. On `changed`, each screen calls its own endpoint again (`/api/admin/live/{id}`, `/api/me/live` or `/api/public/board/{id}`). This replaces today's `storage` event in `hooks/useLive.js`.

### Test support (dev only)
| api.js | Method | Path | Returns |
|---|---|---|---|
| `resetData()` | POST | `/api/test/reset` | 204, database back to the seed data |

Enable it only with the Spring profile `dev`. It must not exist in a production build.

### Not endpoints
| api.js | Why |
|---|---|
| `getSession()`, `logout()` | the browser reads or deletes the stored token |
| `todayIso()`, `isClosed()` | display helpers; the backend sends `closed` itself |
| `advanceStatuses()` | becomes a backend `@Scheduled` job: `Applied` → `Under review` after a few seconds |

## Data shapes

**Student** (never includes `password`)
```json
{ "id": 1, "name": "Aarav Sharma", "email": "aarav@student.test", "phone": "9876543210", "roll": "22CSE001",
  "branch": "CSE", "cgpa": 8.2, "backlogs": 0, "gender": "Male", "roles": ["Developer"],
  "resume": "aarav_resume.pdf", "currentOfferLpa": null, "preferences": [3, 7] }
```
**StudentStats** = Student + `applications` (count, not withdrawn), `placed` (boolean), `placedAt` (company names or `null`).

**Drive**
```json
{ "id": 1, "company": "HCLTech", "role": "Graduate Engineer Trainee", "type": "Full-time", "packageLpa": 4.5,
  "ctc": { "base": 3.8, "bonus": 0.4, "other": 0.3 }, "minCgpa": 6.5, "branches": ["CSE", "IT", "ECE", "EEE"],
  "location": "Noida", "deadline": "2027-01-20", "jobRole": "QA / Testing", "about": "Global IT services company...",
  "slots": ["2027-01-08", "2027-01-22"], "jd": { "responsibilities": ["..."], "skills": ["Core Java", "SQL"] },
  "closedByOfficer": false, "closed": false }
```
`type` is `Full-time` or `Internship`. `closed` is true when the officer closed it or the deadline has passed.

**DriveForm** (create and edit): the Drive fields without `id`, `ctc` and `jd`, plus `ctcBase`, `ctcBonus` (optional numbers), and `responsibilities`, `skills` as text with one item per line.

**DriveStats** = Drive + `applicants`, `shortlisted`, `selected`, `eligibleCount` (numbers).

**Application**
```json
{ "id": 2, "studentId": 1, "driveId": 2, "status": "Under review", "appliedAt": 1796454600000,
  "slot": "2027-01-08", "resume": "aarav_resume.pdf", "withdrawReason": null }
```
**ApplicationWithDrive** = Application + `company`, `role`, `packageLpa`, `ctc`.

**Eligibility check** (in `getDrive().checks`)
```json
{ "rule": "CGPA cutoff", "passed": false, "reason": "CGPA 6.8 is below the cutoff of 7.0." }
```
Rules, in order: `CGPA cutoff`, `No active backlogs`, `Eligible branch`, `Dream offer rule` (package ≥ 1.5 × current offer), `Before deadline`.

**LiveView**
```json
{ "driveId": 13, "company": "Cognizant", "role": "...", "packageLpa": 4.0, "location": "...",
  "status": "live", "date": "2026-12-13", "startedAt": 0, "endedAt": null, "announcement": "",
  "rounds": [ { "index": 0, "name": "Aptitude", "minutes": 10,
                "rooms": [ { "name": "Lab 1", "current": null } ],
                "waiting": [], "entered": 0, "cleared": 0, "out": 0 } ],
  "totals": { "candidates": 24, "active": 0, "inRoom": 0, "selected": 0, "out": 0, "notReached": 0, "interviewsPerHour": 0 },
  "selected": [], "log": [ { "at": 0, "text": "Drive day started with 24 candidates" } ], "canUndo": false }
```
- `status`: `none`, `planned`, `live` or `ended`.
- A person in `current`, `waiting` or `selected`: `{ studentId, token, state, round, room, enteredAt, calledAt, name, roll, branch }`. `state` is `waiting`, `in-room`, `selected`, `out` or `not-reached`. Tokens look like `C-001`.
- `me` (student only): `{ token, state, roundIndex, roundName, room, position, etaMinutes, roomsRunning, history: [{ round, result, at, roundName }] }`. `position` and `etaMinutes` are `null` unless the student is waiting.
