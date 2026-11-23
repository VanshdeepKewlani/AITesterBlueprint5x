# Test Cases: [Feature / Module Name]

## Document Info

| Field | Details |
|---|---|
| **Project** | [Project name] |
| **Feature / Module** | [Feature under test] |
| **Version / Build** | [e.g., v1.2.0 / build 345] |
| **Author** | [Name] |
| **Reviewer** | [Name] |
| **Created** | [YYYY-MM-DD] |
| **Last Updated** | [YYYY-MM-DD] |
| **Related Requirement / Ticket** | [e.g., JIRA-123, PRD link] |

---

## 1. Scope

### In Scope
- [Functionality or flow being tested]
- [Functionality or flow being tested]

### Out of Scope
- [Anything explicitly not covered]

---

## 2. Test Environment

| Item | Details |
|---|---|
| **Environment** | [Dev / QA / Staging / Prod] |
| **OS / Platform** | [e.g., Windows 11, macOS 14, Android 14] |
| **Browser / Device** | [e.g., Chrome 130, iPhone 15] |
| **Test Data** | [Accounts, datasets, or files required] |
| **Dependencies** | [APIs, services, feature flags] |

---

## 3. Preconditions (Global)

- [ ] [e.g., User account exists and is active]
- [ ] [e.g., Test database seeded with baseline data]
- [ ] [e.g., Feature flag `X` is enabled]

---

## 4. Test Case Summary

| ID | Title | Type | Priority | Status |
|---|---|---|---|---|
| TC-001 | [Short title] | Functional | High | Not Run |
| TC-002 | [Short title] | Negative | Medium | Not Run |
| TC-003 | [Short title] | UI | Low | Not Run |

**Type options:** Functional, Negative, Boundary, UI/UX, Integration, Performance, Security, Accessibility, Regression
**Priority options:** Critical, High, Medium, Low
**Status options:** Not Run, Pass, Fail, Blocked, Skipped

---

## 5. Detailed Test Cases

### TC-001: [Test Case Title]

| Field | Details |
|---|---|
| **Objective** | [What this test verifies] |
| **Type** | [Functional / Negative / Boundary / ...] |
| **Priority** | [Critical / High / Medium / Low] |
| **Related Requirement** | [Req ID or ticket] |
| **Preconditions** | [State required before running] |
| **Test Data** | [Inputs, e.g., username: `test_user`] |

**Steps**

| # | Action | Expected Result |
|---|---|---|
| 1 | [Action the tester performs] | [What should happen] |
| 2 | [Action the tester performs] | [What should happen] |
| 3 | [Action the tester performs] | [What should happen] |

**Overall Expected Result:** [Final outcome if all steps pass]

**Actual Result:** _[Fill in during execution]_

**Status:** ☐ Pass  ☐ Fail  ☐ Blocked  ☐ Skipped

**Executed By / Date:** [Name] / [YYYY-MM-DD]

**Notes / Defect Link:** [Observations, screenshots, bug ID]

---

### TC-002: [Test Case Title]

| Field | Details |
|---|---|
| **Objective** | |
| **Type** | |
| **Priority** | |
| **Related Requirement** | |
| **Preconditions** | |
| **Test Data** | |

**Steps**

| # | Action | Expected Result |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |

**Overall Expected Result:**

**Actual Result:**

**Status:** ☐ Pass  ☐ Fail  ☐ Blocked  ☐ Skipped

**Executed By / Date:**

**Notes / Defect Link:**

---

### TC-003: [Test Case Title]

| Field | Details |
|---|---|
| **Objective** | |
| **Type** | |
| **Priority** | |
| **Related Requirement** | |
| **Preconditions** | |
| **Test Data** | |

**Steps**

| # | Action | Expected Result |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |

**Overall Expected Result:**

**Actual Result:**

**Status:** ☐ Pass  ☐ Fail  ☐ Blocked  ☐ Skipped

**Executed By / Date:**

**Notes / Defect Link:**

---

## 6. Example (Filled-In Test Case)

### TC-EX-001: Successful login with valid credentials

| Field | Details |
|---|---|
| **Objective** | Verify a registered user can log in with a valid email and password |
| **Type** | Functional |
| **Priority** | Critical |
| **Related Requirement** | REQ-AUTH-01 |
| **Preconditions** | User account `qa.user@example.com` exists and is active |
| **Test Data** | Email: `qa.user@example.com`, Password: `ValidPass#123` |

**Steps**

| # | Action | Expected Result |
|---|---|---|
| 1 | Navigate to the login page | Login form is displayed with email and password fields |
| 2 | Enter the valid email and password | Fields accept input; password is masked |
| 3 | Click **Log In** | User is redirected to the dashboard and a welcome message appears |

**Overall Expected Result:** User is authenticated and lands on the dashboard.

---

## 7. Execution Summary

| Metric | Count |
|---|---|
| Total Test Cases | |
| Passed | |
| Failed | |
| Blocked | |
| Skipped | |
| Not Run | |
| **Pass Rate** | % |

---

## 8. Defects Raised

| Defect ID | Linked Test Case | Severity | Summary | Status |
|---|---|---|---|---|
| BUG-001 | TC-001 | High | [Short description] | Open |

---

## 9. Sign-Off

| Role | Name | Date | Signature / Approval |
|---|---|---|---|
| QA Lead | | | |
| Product Owner | | | |
| Dev Lead | | | |

---

## Revision History

| Version | Date | Author | Changes |
|---|---|---|---|
| 0.1 | [YYYY-MM-DD] | [Name] | Initial draft |
