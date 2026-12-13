# CampusHire placement portal

React frontend (working, with a mock API), Java Spring Boot backend (skeleton, in progress) and Selenium + TestNG UI tests (skeleton). The backend replaces the mock API once its endpoints are ready.

## What makes it different: Drive Day Live
Most placement portals stop at "shortlisted". The interview day itself still runs on paper lists, shouting names in corridors and WhatsApp forwards. CampusHire runs that day.

- **Officer control room** (`/admin/live/<id>`): plan the rounds (aptitude, technical, HR) and their rooms, start the day, call the next candidate into a free room, mark them cleared or out, undo a mistake, send an announcement, end the day.
- **Student live card** (top of `/home`, and `/live`): your token, your place in the queue, the estimated wait, and the room to go to. When you are called, the card turns orange and the browser tab flashes.
- **Hall screen** (`/board/<id>`, no login): for the TV in the waiting hall. Rooms, who is inside, the next tokens and the announcement. Shows first names only.
- **Results flow back**: clearing the last round sets the application to "Selected" (an offer the student accepts on My applications). "Out" sets it to "Rejected".
- **After the day**: a funnel showing how many cleared each round.

All three screens update together. Open the control room in one tab and a student or the hall screen in another: each action appears in the other tab within a second (the browser's `storage` event). With the Java backend this becomes server-sent events.

**Demo**: after a reset, the Cognizant drive (`/admin/live/13`) is already running with 24 candidates. Aarav is in the Technical interview queue and Rohan is in HR. To see both sides at once, log in as the officer with "Remember me" ticked in one tab, and as Aarav without it in another tab.

## Run the frontend
```bash
cd campushire/frontend
npm install
npm run dev
```
Open http://localhost:5173

## Backend and UI tests: setup for teammates

### Versions (keep these the same on every machine)
| Tool | Version |
|---|---|
| Java (JDK) | 25 |
| Maven | 3.10.x |
| Spring Boot | 4.2.0 |
| MySQL | 8 or newer |
| JWT library (jjwt) | 0.13.0 |
| Selenium | 4.55.0 |
| TestNG | 7.12.0 |
| IDE | Spring Tools for Eclipse (https://spring.io/tools) |

Use the Spring Tools for Eclipse download, not plain Eclipse with the Spring Tools plugin added from the Marketplace: on Eclipse 4.41 that plugin breaks Eclipse's startup.

### One-time setup
1. In Eclipse, open (or create) a workspace folder **outside** the repo, for example `~/campushire-workspace`. The repo goes inside it: `~/campushire-workspace/campushire`.
2. Settings → Maven → Installations: add your own Maven and tick it.
3. Settings → Java → Installed JREs: add JDK 25 and tick it. Settings → Java → Compiler: compliance level 25.
4. Help → Eclipse Marketplace: install **TestNG for Eclipse**.
5. File → Import → Maven → Existing Maven Projects → choose the `campushire` folder. Eclipse finds `backend` and `ui-tests`. (`.project`, `.classpath` and `.settings/` are not in git, so always import this way.)

### Database
Create the database and its user once (pick your own password):
```sql
CREATE DATABASE campushire;
CREATE USER 'campushire'@'localhost' IDENTIFIED BY 'your-password-here';
GRANT ALL PRIVILEGES ON campushire.* TO 'campushire'@'localhost';
```
The password is never stored in git. `application.properties` reads it from the `DB_PASSWORD` environment variable.

### Run the backend
Run → Run Configurations → Spring Boot App → new configuration:
- Project: `backend`, Main type: `com.campushire.CampusHireApplication`
- Environment tab: add `DB_PASSWORD` = your MySQL password

It is running when the console shows `Tomcat started on port 8080`.

Backend tests (`backend/src/test/java`) use an in-memory H2 database (`backend/src/test/resources/application.properties`), so they need no MySQL.

### Run the UI tests
Start the frontend first, then right-click `ui-tests/testng.xml` → Run As → TestNG Suite. Selenium downloads the browser driver itself.

### Package names
| Project | Base package |
|---|---|
| backend | `com.campushire` |
| ui-tests | `com.campushire.uitests` |

Empty folders contain a `.gitkeep` file so git keeps them. Delete it once a folder has real files.

## Test logins (demo data only)
| Who | Email | Password | Why this user |
|---|---|---|---|
| Student, eligible | `aarav@student.test` | `Test@1234` | CSE, CGPA 8.2, no backlogs |
| Student, low CGPA | `diya@student.test` | `Test@1234` | CGPA 6.8, fails drives with a 7.0+ cutoff |
| Student, backlogs | `kabir@student.test` | `Test@1234` | 2 backlogs, not eligible anywhere |
| Student, already placed | `meera@student.test` | `Test@1234` | 8 LPA offer, so only drives of 12 LPA or more |
| Student, CGPA exactly 7.0 | `rohan@student.test` | `Test@1234` | boundary case for 7.0 cutoffs |
| Student, offer waiting | `sara@student.test` | `Test@1234` | Mu Sigma offer (5.5 LPA) to accept or decline |
| Placement officer | `admin@placement.test` | `Admin@1234` | all `/admin` pages |

Four more students (Ananya, Vikram, Arjun, Priya) fill the officer's lists. Twenty more (`<firstname>@student.test`, for example `ishaan@student.test`) are candidates on the live Cognizant drive day. Their passwords are the same.

## Pages
| Who | Page | URL |
|---|---|---|
| Everyone | Login, Register | `/login`, `/register` |
| Everyone | Company profile (opens in a new tab) | `/company/<id>` |
| Everyone | Hall screen for a drive day (no login) | `/board/<id>` |
| Student | My drive day | `/live` |
| Officer | Drive days, control room | `/admin/live`, `/admin/live/<id>` |
| Student | Home: offers waiting, next interview, drives closing soon | `/home` |
| Student | Drives list | `/drives` |
| Student | Drive details and apply | `/drives/<id>` |
| Student | My applications and preference ranking | `/applications` |
| Student | Profile: edit phone, roles, resume; change password | `/profile` |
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
| Accept or decline an offer | ✓ | |
| Edit phone, preferred roles and resume; change password | ✓ | |
| Post a drive and set its criteria (CGPA, branches, package, deadline, interview dates) | | ✓ |
| Edit, close, reopen or delete a drive (delete only if nobody applied) | | ✓ |
| See every application; shortlist, reject or make an offer | | ✓ |
| See every student; correct CGPA and backlogs | | ✓ |

## Application statuses
`Applied` → `Under review` (automatic, about 4 s) → `Shortlisted` / `Rejected` (officer) → `Selected` = offer made (officer) → `Offer accepted` / `Offer declined` (student).
A student can withdraw while the status is Applied, Under review or Shortlisted.

## Login sessions
"Remember me" ticked keeps you logged in after the browser closes (localStorage). Unticked, the login ends when the tab closes (sessionStorage), and it belongs to that tab only, so another tab can stay logged in as someone else.

## Reset data between tests
Open `http://localhost:5173/reset`.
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
| No two interviews on the same date | Aarav has Infosys on 2027-01-08 → HCLTech on 2027-01-08 fails |
| Interview date must be one the officer set | any other date fails |
| No duplicate application | applying twice to the same drive fails |
| No re-applying after withdrawing | withdraw from Capgemini, then apply again → refused |
| Accepting an offer | other offers are declined; pending applications below 1.5× the offer are withdrawn automatically |
| Profile: phone is 10 digits starting 6–9; at least 1 role; resume must be PDF | |
| Change password: current must match, new ≥ 8 characters and different, confirm must match | |
| Register: roll number format `22CSE045`, CGPA 0–10, password ≥ 8 characters | |

## Project structure
```
frontend/             React app (Vite)
  src/
    api/api.js        mock API: the only file that changes when the backend is ready
    mock/data.js      seed data
    mock/liveSeed.js  the running Cognizant drive day (20 extra students)
    hooks/useLive.js  keeps live screens current (storage event + polling)
    pages/            one file per page
    components/       nav, toast
backend/              Java Spring Boot 4.2, Maven (skeleton)
  src/main/java/com/campushire/
    CampusHireApplication.java   starts the app
    config/           security, CORS, seed data
    security/         JWT creation and checking
    entity/           database tables (entity/live/ for Drive Day Live)
    repository/       database queries
    dto/request/      JSON the frontend sends
    dto/response/     JSON the backend returns
    service/          business rules (service/live/ for Drive Day Live and SSE)
    controller/       REST endpoints (controller/admin/ for officer endpoints)
    exception/        error handling
  src/main/resources/application.properties   MySQL settings
  src/test/java/      JUnit + MockMvc tests (controller/, service/)
  src/test/resources/application.properties   H2 settings for tests
ui-tests/             Selenium + TestNG, Maven (skeleton)
  testng.xml          which tests to run
  src/test/java/com/campushire/uitests/
    base/             browser setup and teardown
    pages/            page objects (pages/admin/ for officer pages)
    tests/            auth/, student/, admin/, live/
    utils/            config, waits, test data
  src/test/resources/config.properties          base URL, browser, timeouts
docs/API.md           list of backend endpoints (the contract between api.js and the backend)
LOCATORS.md           every element id for Selenium
```

## Connecting the Java backend later
Replace the body of each function in `frontend/src/api/api.js` with a `fetch()` call to the matching endpoint listed in `docs/API.md`. Keep the function names and return shapes the same, so pages and tests do not change.
