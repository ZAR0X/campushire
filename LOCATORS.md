# Locators for Selenium tests

Every element below has a fixed `id`. **Never rename an id once a test uses it.**
If you need a new one, add it here first.

Base URL: `http://localhost:5173`
Before each test, open `http://localhost:5173/reset`. It restores the demo data and logs out.

Test logins are in `README.md`.

---

## Page 1 — Login and Register (Member D)

Topics: WebDriver basics, locators, `sendKeys`, `click`, `clear`, checkbox, radio, single and multi-select dropdown, file upload, simple alert, hard assertions.

### `/login`
| Element | Locator | Notes |
|---|---|---|
| Heading | `By.id("login-heading")` | |
| Email | `By.id("login-email")` or `By.name("email")` | |
| Password | `By.id("login-password")` or `By.name("password")` | type changes to `text` when "Show password" is ticked |
| Show password | `By.id("show-password")` | checkbox |
| Remember me | `By.id("remember-me")` | checkbox: ticked keeps you logged in after the browser closes |
| Log in button | `By.id("login-btn")` | pressing Enter in a field also submits. Students land on `/home`, the officer on `/admin` |
| Error message | `By.id("login-error")` | appears after about 1 second |
| Success notice | `By.id("login-notice")` | after reset or registration |
| Create account link | `By.linkText("Create an account")` or `By.id("register-link")` | |
| Reset demo data | open `http://localhost:5173/reset` | restores the sample data and logs out |

### `/register`
| Element | Locator | Notes |
|---|---|---|
| Full name | `By.id("reg-name")` | |
| Email | `By.id("reg-email")` | |
| Mobile number | `By.id("reg-phone")` | 10 digits starting with 6–9; letters are removed as you type |
| Password / confirm | `By.id("reg-password")`, `By.id("reg-confirm-password")` | |
| Roll number | `By.id("reg-roll")` | format `22CSE045` |
| Branch | `By.id("reg-branch")` | **single `<select>`**: use `Select` |
| CGPA | `By.id("reg-cgpa")` | |
| Backlogs | `By.id("reg-backlogs")` | default `0`: `clear()` first |
| Gender | `By.id("gender-male")`, `gender-female`, `gender-other` | radio |
| Date of birth | `By.id("reg-dob")` | `<input type="date">` |
| Preferred roles | `By.id("reg-roles")` | **multi `<select>`**: `Select.isMultiple()` is true |
| Resume | `By.id("reg-resume")` | file upload: `sendKeys(absolutePath)` |
| Selected file name | `By.id("resume-file-name")` | |
| Accept rules | `By.id("reg-terms")` | checkbox |
| Create account | `By.id("register-btn")` | success shows a **simple alert**, then goes to login |
| Clear form | `By.id("reg-clear-btn")` | |
| Field errors | `By.id("<field>-error")` e.g. `name-error`, `email-error`, `phone-error`, `roll-error`, `cgpa-error`, `terms-error` | |
| Form error | `By.id("register-error")` | |

### `/home` — Student home
| Element | Locator | Notes |
|---|---|---|
| Heading | `By.id("home-heading")` | "Hi, Aarav" |
| Offer banner | `By.id("offer-banner")`, link `offer-banner-link` | only when an offer is waiting |
| Stats | `By.id("home-active")`, `home-shortlisted`, `home-offers`, `home-eligible` | |
| Next interview | `By.id("next-interview-date")`, `next-interview-company`, `next-interview-link` | or `no-interview` |
| Closing soon | `By.id("closing-<driveId>")`, link `closing-link-<driveId>` | eligible drives not applied to yet |
| Buttons | `By.id("home-browse-btn")`, `home-applications-btn` | |

---

## Page 2 — Drives list (Member E)

Topics: XPath and CSS, single and multi-select dropdown, radio, checkbox, web tables, sorting, paging, hover, Enter key, explicit wait.

### `/drives`
| Element | Locator | Notes |
|---|---|---|
| Heading | `By.id("drives-heading")` | |
| Search box | `By.id("drive-search")` | press Enter or click Search |
| Search button | `By.id("search-btn")` | |
| Branch filter | `By.id("filter-branch")` | single `<select>` |
| Sort by | `By.id("sort-by")` | single `<select>`: values `company`, `package`, `cgpa`, `deadline` |
| Rows per page | `By.id("page-size")` | values `5`, `10`, `all` |
| Job type | `By.id("type-all")`, `type-full-time`, `type-internship` | radio |
| Eligible only | `By.id("eligible-only")` | checkbox |
| Locations | `By.id("filter-locations")` | multi `<select>` |
| Clear filters | `By.id("clear-filters-btn")` | |
| Loading text | `By.id("drives-loading")` | shows about 0.7 s each time filters change: wait for it to disappear |
| Table | `By.id("drives-table")` | |
| A row | `By.id("drive-row-<id>")` or `//tr[@data-company='HCLTech']` | |
| Column header sort | `By.id("sort-company")`, `sort-package`, `sort-cgpa`, `sort-deadline` | click twice for descending |
| Package (hover) | `By.id("pkg-<id>")` | hover shows `By.id("pkg-tooltip-<id>")` |
| Status cell | `By.id("drive-status-<id>")` | your own status if you applied (Applied, Shortlisted, Offer received…), else Eligible / Not eligible / Closed |
| View button | `By.id("view-drive-<id>")` | |
| Count text | `By.id("drives-count")` | "Showing 1–5 of 12 drives" |
| Paging | `By.id("prev-page-btn")`, `By.id("next-page-btn")`, `By.id("page-indicator")` | |
| No results | `By.id("no-drives")` | |

Useful XPath examples:
```java
// Status cell of the HCLTech row
By.xpath("//table[@id='drives-table']//tr[td[1][normalize-space()='HCLTech']]/td[7]")
// Package of a row, using the following-sibling axis
By.xpath("//td[normalize-space()='Zoho']/following-sibling::td[3]")
// All company names in column 1
By.cssSelector("#drives-table tbody tr td:nth-child(1)")
```

---

## Page 3 — Drive details and apply (Member C)

Topics: iframe, new window, JavaScriptExecutor, explicit wait, simple alert, date input.

### `/drives/<id>` (HCLTech is `/drives/1`)
| Element | Locator | Notes |
|---|---|---|
| Back link | `By.id("back-to-drives")` | |
| Company / role | `By.id("drive-title")`, `By.id("drive-role")` | |
| Facts | `By.id("fact-package")`, `fact-cgpa`, `fact-location`, `fact-deadline` | |
| Company profile | `By.id("company-profile-btn")` | opens a **new tab** at `/company/<id>` |
| JD iframe | `By.id("jd-frame")` or name `jd-frame` | **switch into it** |
| Inside iframe: title | `By.id("jd-title")` | |
| Inside iframe: read checkbox | `By.id("jd-read")` | ticking it enables Apply |
| Eligibility message | `By.id("eligibility-status")` | |
| Reasons (not eligible) | `By.id("eligibility-reasons")` | |
| Eligibility details | `By.id("eligibility-details")` | a collapsed `<details>`: text is hidden until opened. Open with `eligibility-details-toggle`, or read it with JavaScriptExecutor |
| Each rule | `//li[@data-rule='CGPA cutoff']` | `data-passed` is `true` or `false` |
| Interview date | `By.id("interview-date")` | **single `<select>`** of dates set by the officer; option values are `YYYY-MM-DD` |
| Resume choice | `By.id("resume-choice")` | values `profile`, `upload` |
| Resume file | `By.id("apply-resume")` | only shown when `upload` is chosen |
| Apply | `By.id("apply-btn")` | **disabled until the JD box is ticked**: use `elementToBeClickable` |
| Apply error | `By.id("apply-error")` | slot clash, or re-applying after withdrawing |
| After applying | **simple alert** "Application submitted to …", then `By.id("application-status")` | |

### `/company/<id>` (new tab)
| Element | Locator |
|---|---|
| Company name | `By.id("company-name")` |
| About | `By.id("company-about")` |
| Close tab | `By.id("close-tab-btn")` |

Page title is `"<Company> | Company profile"`.

---

## Page 4 — My applications (Member B)

Topics: confirm and prompt alerts, fluent wait, drag and drop, keyboard keys, `dependsOnMethods` (accept offer depends on the officer's select test).

### `/applications`
| Element | Locator | Notes |
|---|---|---|
| Table | `By.id("applications-table")` | |
| A row | `By.id("app-row-<id>")` or `//tr[@data-company='HCLTech']` | new applications get id 50, 51… |
| Status | `By.id("app-status-<id>")` | **Applied → Under review after about 4 seconds**: use a fluent wait. Shows "Offer received" for an offer |
| Withdraw | `By.id("withdraw-btn-<id>")` | opens a **confirm**, then a **prompt** for the reason |
| Accept / decline offer | `By.id("accept-offer-btn-<id>")`, `decline-offer-btn-<id>` | shown when status is "Offer received". Accept: **confirm**, then a **simple alert** listing applications that were withdrawn automatically. Decline: **confirm** |
| Toast | `By.cssSelector("[id^='toast-']")` | **id changes every time**: use a partial match |
| Ranking list | `By.id("preference-list")` | |
| A ranked item | `By.id("pref-<driveId>")` or `//li[@data-company='Infosys']` | drag with `Actions`; or focus it and press `Keys.ARROW_UP` / `ARROW_DOWN` |
| Save order | `By.id("save-preferences-btn")` | shows a **simple alert** |

Drag example:
```java
WebElement from = driver.findElement(By.id("pref-2"));
WebElement to = driver.findElement(By.id("pref-1"));
new Actions(driver).clickAndHold(from).moveToElement(to).release().perform();
```

---

## Page 5 — Admin: placement officer (Member A)

Topics: right-click, double-click, Actions class, checkboxes in a table, form validation, confirm alerts, `DataProvider` (drive criteria and CGPA limits).

The officer posts drives and sets their criteria, reviews applications, and corrects student records.

### `/admin` — Dashboard
| Element | Locator | Notes |
|---|---|---|
| Heading | `By.id("dashboard-heading")` | |
| Stats | `By.id("stat-open-drives")`, `stat-placed`, `stat-pending`, `stat-highest` | |
| Task cards | `By.id("task-new-drive")`, `task-drives`, `task-review`, `task-students` | links |
| Branch table | `By.id("branch-table")`, row `By.id("branch-row-CSE")` | |
| Upcoming deadlines | `By.id("upcoming-table")`, link `By.id("upcoming-link-<driveId>")` | |

### `/admin/drives` — All drives (companies)
| Element | Locator | Notes |
|---|---|---|
| New drive | `By.id("new-drive-btn")` | |
| Search | `By.id("admin-drive-search")`, button `admin-drive-search-btn` | |
| Show filter | `By.id("admin-drive-state")` | values `""`, `open`, `closed` |
| Table | `By.id("admin-drives-table")` | |
| A row | `By.id("admin-drive-row-<id>")` or `//tr[@data-company='HCLTech']` | |
| Company link | `By.id("admin-drive-link-<id>")` | |
| Applied count | `By.id("admin-drive-applicants-<id>")` | "2 / 4 eligible" |
| Status | `By.id("admin-drive-status-<id>")` | Open / Closed by officer / Deadline passed |
| Row buttons | `By.id("view-applicants-<id>")`, `edit-drive-<id>`, `toggle-drive-<id>`, `delete-drive-<id>` | Close asks a **confirm**. Delete asks a **confirm**; if the drive has applications it is refused with a **simple alert** |

### `/admin/drives/new` and `/admin/drives/<id>/edit` — Drive form
| Element | Locator | Notes |
|---|---|---|
| Company, job title | `By.id("drive-company")`, `drive-role` | |
| Job type | `By.id("drive-type-full-time")`, `drive-type-internship` | radio |
| Role category | `By.id("drive-job-role")` | single `<select>` |
| Location | `By.id("drive-location")` | single `<select>` |
| Deadline | `By.id("drive-deadline")` | date; cannot be in the past for a new drive |
| Package, base, bonus | `By.id("drive-package")`, `drive-ctc-base`, `drive-ctc-bonus` | |
| Minimum CGPA | `By.id("drive-min-cgpa")` | 0–10 |
| Eligible branches | `By.id("drive-branches")` | **multi `<select>`** |
| Interview dates | `By.id("drive-slot-input")` then `drive-slot-add`; list `drive-slot-list`, each `drive-slot-<YYYY-MM-DD>`, remove `drive-slot-remove-<YYYY-MM-DD>` | at least one is required |
| About, responsibilities, skills | `By.id("drive-about")`, `drive-responsibilities`, `drive-skills` | `<textarea>`; one item per line |
| Field errors | `By.id("drive-<field>-error")` e.g. `drive-company-error`, `drive-minCgpa-error`, `drive-branches-error` | |
| Form error | `By.id("drive-form-error")` | also shows duplicate company + role |
| Submit / cancel | `By.id("drive-form-submit")`, `drive-form-cancel` | success shows a **simple alert**, then the drive page |

### `/admin/drives/<id>` — One drive and its applicants
| Element | Locator | Notes |
|---|---|---|
| Title, role | `By.id("admin-drive-title")`, `admin-drive-role` | |
| Edit criteria | `By.id("admin-drive-edit-btn")` | |
| Facts | `By.id("admin-fact-package")`, `admin-fact-cgpa`, `admin-fact-branches`, `admin-fact-deadline` | |
| Stats | `By.id("drive-stat-eligible")`, `drive-stat-applied`, `drive-stat-shortlisted`, `drive-stat-selected` | |
| Status filter | `By.id("drive-applicant-status")` | |
| Applicants table | same as the Applications table below | |
| Eligible but not applied | `By.id("eligible-not-applied-table")`, row `eligible-row-<studentId>` | |

### `/admin/applications` — All applications (shortlisting)
| Element | Locator | Notes |
|---|---|---|
| Filters | `By.id("admin-filter-drive")`, `admin-filter-status` | single `<select>` |
| Stats | `By.id("stat-total")`, `stat-review`, `stat-shortlisted`, `stat-selected` | |
| Tick all / one row | `By.id("select-all")`, `select-<appId>` | |
| Ticked count | `By.id("selected-count")` | "2 of 9 ticked" |
| Bulk buttons | `By.id("bulk-shortlist-btn")`, `bulk-reject-btn`, `bulk-select-btn` | "Mark selected" makes an offer and asks a **confirm**. Rows that are Withdrawn, Offer accepted or Offer declined cannot be changed |
| A row | `By.id("admin-row-<appId>")` or `//tr[@data-roll='22ECE014']` | **right-click** opens the row menu |
| Row menu | `By.id("row-menu")`: `menu-shortlist`, `menu-reject`, `menu-select` | |
| CGPA cell | `By.id("cgpa-<appId>")` | **double-click** to edit |
| CGPA editor | `By.id("cgpa-input-<appId>")` | type, then `Keys.ENTER` to save or `Keys.ESCAPE` to cancel |
| Student / drive links | `By.id("student-link-<appId>")`, `drive-link-<appId>` | |
| Status | `By.id("admin-status-<appId>")` | |
| Toast | `By.cssSelector("[id^='toast-']")` | |

### `/admin/students` — All students
| Element | Locator | Notes |
|---|---|---|
| Search | `By.id("student-search")` | press Enter |
| Branch | `By.id("student-branch")` | single `<select>` |
| Placement | `By.id("placement-all")`, `placement-placed`, `placement-unplaced` | radio |
| Table / row | `By.id("students-table")`, `student-row-<id>` or `//tr[@data-roll='22CSE001']` | |
| Open student | `By.id("student-open-<id>")` | |
| Placement badge | `By.id("student-placed-<id>")` | |

### `/admin/students/<id>` — One student
| Element | Locator | Notes |
|---|---|---|
| Name, email | `By.id("student-name")`, `student-email` | |
| Facts | `By.id("student-cgpa")`, `student-backlogs`, `student-applications`, `student-offer` | |
| Edit CGPA / backlogs | `By.id("edit-cgpa")`, `edit-backlogs` | |
| Save | `By.id("student-save-btn")` | success `student-edit-success`, error `student-edit-error` |
| Eligible drives | `By.id("student-eligible-drives")` | changes straight after saving |
| Applications | `By.id("student-applications-table")` | |

---

## Student profile — `/profile` (Member D)
| Element | Locator | Notes |
|---|---|---|
| Name, email | `By.id("profile-name")`, `profile-email` | |
| Facts | `By.id("profile-cgpa")`, `profile-backlogs`, `profile-gender`, `profile-offer` | read-only |
| Mobile number | `By.id("profile-phone")` | error `profile-phone-error` |
| Preferred roles | `By.id("profile-roles")` | **multi `<select>`**; error `profile-roles-error` if none |
| Replace resume | `By.id("profile-resume")` | file upload; non-PDF gives `profile-resume-error` |
| Save profile | `By.id("profile-save-btn")` | success `profile-saved` |
| Change password | `By.id("pw-current")`, `pw-next`, `pw-confirm`, button `pw-save-btn` | errors `pw-current-error`, `pw-next-error`, `pw-confirm-error`; success `pw-changed` |
| Rules | `By.id("profile-rules")`; dream offer line `profile-dream-rule` | |

---

## Drive Day Live (the USP) — everyone helps here
Live screens refresh on their own. In tests, wait for the text to change with `WebDriverWait` and `ExpectedConditions.textToBePresentInElementLocated(...)`; never use `Thread.sleep`.
Two-tab tests: open a second window with `driver.switchTo().newWindow(WindowType.TAB)`, then switch between handles.

### `/admin/live` — Drive days (officer)
| Element | Locator | Notes |
|---|---|---|
| Heading | `By.id("live-heading")` | |
| "Live now" banner | `By.id("live-now-13")` | also on `/admin` dashboard |
| Open control room | `By.id("open-control-13")` | |
| Hall screen button | `By.id("open-board-13")` | **opens a new tab** |
| Table | `By.id("live-table")`, rows `live-row-<driveId>`, button `live-open-<driveId>` | button text: Plan day / Edit plan / Control room / Summary |

### `/admin/live/<id>` — Control room (officer)
Room keys are `<round index>-<room name in lowercase with dashes>`, for example `1-room-204`.

| Element | Locator | Notes |
|---|---|---|
| Heading, status | `By.id("control-heading")`, `live-status` | status text: Live / Ended |
| KPIs | `By.id("kpi-active")`, `kpi-in-room`, `kpi-selected`, `kpi-rate` | |
| Announcement | `By.id("announce-input")`, button `announce-btn` | max 140 characters; empty clears it |
| Round column | `By.id("round-0")`, `round-1`, `round-2` | |
| Room card | `By.id("room-1-room-204")` | |
| Call next | `By.id("call-next-1-room-204")` | only when the room is free; text `Call C-007`; disabled when the queue is empty |
| Running timer | `By.id("timer-1-room-204")` | mm:ss since the call |
| Cleared / Out | `By.id("clear-<studentId>")`, `out-<studentId>` | Aarav is student 1 |
| Queue | `By.id("queue-1")`, items `queue-1-C-003` | oldest first |
| Undo | `By.id("undo-btn")` | undoes the last call or result; disabled when nothing to undo |
| End day | `By.id("end-day-btn")` | **JS confirm**; fails with a toast while someone is in a room |
| Hall screen | `By.id("hall-screen-btn")` | **opens a new tab** |
| Offers, activity | `By.id("selected-list")`, `activity-log` | |
| After the day | `By.id("day-funnel")`, bars `funnel-0`… | |

Plan screen (drives with no day yet, for example `/admin/live/1` after shortlisting someone):

| Element | Locator | Notes |
|---|---|---|
| Date | `By.id("plan-date")` | error `plan-date-error` |
| Round fields | `By.id("round-name-0")`, `round-minutes-0`, `round-rooms-0` | rooms comma separated; error `round-0-error` |
| Add / remove round | `By.id("add-round-btn")`, `remove-round-0` | no rounds gives `plan-rounds-error` |
| Save plan | `By.id("save-plan-btn")` | |
| Start day | `By.id("start-day-btn")` | **JS confirm**; needs at least one shortlisted student |
| Candidates | `By.id("plan-candidates")`; empty `no-candidates` | |

### `/home` and `/live` — Student live card
| Element | Locator | Notes |
|---|---|---|
| Card | `By.id("live-card-13")` | class contains `livecard--called` when it is your turn |
| Headline | `By.id("live-headline")` | "You're #2 in the queue" / "Go to Room 206 now" / "You cleared every round" |
| Position, room | `By.id("live-position")`, `live-room` | only while waiting / when called |
| Detail, token | `By.id("live-detail")`, `live-token` | |
| Round steps | `By.id("live-step-0")`… | class `step--cleared`, `step--now`, `step--out` |
| Announcement | `By.id("live-announcement")` | |
| No drive day | `By.id("no-live")` | `/live` only |

### `/board/<id>` — Hall screen (no login)
| Element | Locator | Notes |
|---|---|---|
| Heading, clock | `By.id("board-heading")`, `board-clock` | |
| Round | `By.id("board-round-1")` | |
| Up next | `By.id("board-next-1")` | tokens only |
| Announcement | `By.id("board-announcement")` | |
| Counts | `By.id("board-active")`, `board-selected` | |
| Ended | `By.id("board-ended")` | |

---

## Shared (every page after login)
| Element | Locator |
|---|---|
| Student nav | `By.id("nav-home-link")`, `nav-live`, `nav-drives`, `nav-applications`, `nav-profile` |
| Officer nav | `By.id("nav-admin")` (Dashboard), `nav-admin-live`, `nav-admin-drives`, `nav-admin-applications`, `nav-admin-students` |
| Live dot | `By.id("nav-live-dot")` / `nav-admin-live-dot` | present only while a drive day is running |
| Logged-in name | `By.id("nav-user-name")` |
| Log out | `By.id("logout-btn")` |
| Footer | `By.id("page-footer")` |
| Back to top | `By.id("back-to-top")`: scroll to the bottom with JavaScriptExecutor first |
