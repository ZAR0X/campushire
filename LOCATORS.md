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
| Remember me | `By.id("remember-me")` | checkbox |
| Log in button | `By.id("login-btn")` | pressing Enter in a field also submits |
| Error message | `By.id("login-error")` | appears after about 1 second |
| Success notice | `By.id("login-notice")` | after reset or registration |
| Create account link | `By.linkText("Create an account")` or `By.id("register-link")` | |
| Reset demo data | `By.id("reset-data-btn")` | |

### `/register`
| Element | Locator | Notes |
|---|---|---|
| Full name | `By.id("reg-name")` | |
| Email | `By.id("reg-email")` | |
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
| Field errors | `By.id("<field>-error")` e.g. `name-error`, `email-error`, `roll-error`, `cgpa-error`, `terms-error` | |
| Form error | `By.id("register-error")` | |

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
| Interview date | `By.id("interview-date")` | date input |
| Resume choice | `By.id("resume-choice")` | values `profile`, `upload` |
| Resume file | `By.id("apply-resume")` | only shown when `upload` is chosen |
| Apply | `By.id("apply-btn")` | **disabled until the JD box is ticked**: use `elementToBeClickable` |
| Apply error | `By.id("apply-error")` | e.g. slot clash |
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

Topics: confirm and prompt alerts, fluent wait, drag and drop, keyboard keys, `dependsOnMethods`.

### `/applications`
| Element | Locator | Notes |
|---|---|---|
| Table | `By.id("applications-table")` | |
| A row | `By.id("app-row-<id>")` or `//tr[@data-company='HCLTech']` | new applications get id 50, 51… |
| Status | `By.id("app-status-<id>")` | **Applied → Under review after about 4 seconds**: use a fluent wait |
| Withdraw | `By.id("withdraw-btn-<id>")` | opens a **confirm**, then a **prompt** for the reason |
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

## Page 5 — Admin shortlist (Member A)

Topics: right-click, double-click, Actions class, checkboxes in a table, `DataProvider`.

### `/admin`
| Element | Locator | Notes |
|---|---|---|
| Stats | `By.id("stat-total")`, `stat-review`, `stat-shortlisted`, `stat-selected` | |
| Drive filter | `By.id("admin-filter-drive")` | single `<select>` |
| Status filter | `By.id("admin-filter-status")` | single `<select>` |
| Tick all | `By.id("select-all")` | |
| Tick one row | `By.id("select-<appId>")` | |
| Ticked count | `By.id("selected-count")` | |
| Bulk buttons | `By.id("bulk-shortlist-btn")`, `bulk-reject-btn`, `bulk-select-btn` | "Mark selected" opens a **confirm** |
| A row | `By.id("admin-row-<appId>")` or `//tr[@data-roll='22ECE014']` | **right-click** opens the row menu |
| Row menu | `By.id("row-menu")`: `menu-shortlist`, `menu-reject`, `menu-select` | |
| CGPA cell | `By.id("cgpa-<appId>")` | **double-click** to edit |
| CGPA editor | `By.id("cgpa-input-<appId>")` | type, then `Keys.ENTER` to save or `Keys.ESCAPE` to cancel |
| Status | `By.id("admin-status-<appId>")` | |
| Toast | `By.cssSelector("[id^='toast-']")` | |

---

## Shared (every page after login)
| Element | Locator |
|---|---|
| Nav links | `By.id("nav-drives")`, `nav-applications`, `nav-admin` |
| Logged-in name | `By.id("nav-user-name")` |
| Log out | `By.id("logout-btn")` |
| Footer | `By.id("page-footer")` |
| Back to top | `By.id("back-to-top")`: scroll to the bottom with JavaScriptExecutor first |
