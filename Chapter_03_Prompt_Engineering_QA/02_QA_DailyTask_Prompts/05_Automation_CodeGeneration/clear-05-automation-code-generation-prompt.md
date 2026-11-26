# CLEAR Prompt: Automation Code Generation (SDET)

> **CLEAR = Context, Limits, Examples, Action, Review.**
> **How to use:** Fill in the framework, language and conventions, paste the test cases to automate, and include a sample of your existing code so the output matches your style.

---

# CONTEXT
You are a Senior SDET on **[project / product name]**. The team has manual test cases ready for **[feature / module]** and wants them automated in the existing framework.

- **Automation type:** [UI / API / Both]
- **Language:** [e.g., TypeScript, Java, Python, C#]
- **Framework and tools:** [e.g., Playwright, Selenium + TestNG, Cypress, RestAssured, pytest + requests]
- **Design pattern:** [e.g., Page Object Model, fixtures, Screenplay]
- **Reporting / CI:** [e.g., Allure, HTML report, GitHub Actions, Jenkins]
- **Base URL / environment:** [e.g., https://qa.example.com]
- **Test data approach:** [JSON files, environment variables, factory, database seed]
- **Existing folder structure:** [paste a short tree]
- **Naming conventions:** [e.g., camelCase methods, `*.spec.ts` files]

**Test cases to automate:**
[Paste test cases with ID, preconditions, steps, expected results and test data]

**Locators / API details (if known):**
[Paste element locators, endpoint list, or sample requests and responses]

# LIMITS
- Follow the stated language, framework, pattern and naming conventions exactly, and match the style of the example code.
- Prefer stable locators (role, label, test id) over brittle XPath or CSS chains.
- Never use hard-coded sleeps or fixed waits; use the framework's built-in waiting.
- Never hard-code credentials, tokens or secrets; read them from environment variables or config and show where they are expected.
- Keep tests independent: no test may depend on another test's result or order.
- Keep test data separate from test logic, and use data-driven tests where one case has several data sets.
- One test per test case ID, with meaningful assertions that match every expected result (not only "element exists").
- Add short comments only where intent is not obvious.
- If a locator, endpoint or detail is missing, use a clearly marked placeholder such as `TODO: verify locator`, and do not invent real-looking values.
- The code must compile and run as-is once the TODOs are filled in.
- Use a professional, practical tone, with brief explanations and the code doing most of the work.

# EXAMPLES
**Test case:** "TC-AUTH-001: Successful login. Open login page, enter valid email and password, click Log In. Expected: user lands on the dashboard and sees a welcome message."

**Expected output style (Playwright + TypeScript, Page Object Model):**

```typescript
// pages/LoginPage.ts
import { Page, Locator } from '@playwright/test';

export class LoginPage {
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.loginButton = page.getByRole('button', { name: 'Log In' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
```

```typescript
// tests/auth/login.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Login', () => {
  test('TC-AUTH-001: successful login with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.QA_USER_EMAIL!, process.env.QA_USER_PASSWORD!);

    await expect(page).toHaveURL(/dashboard/);
    await expect(page.getByText('Welcome')).toBeVisible();
  });
});
```

# ACTION
1. Review the test cases and list assumptions (locators, endpoints, test data, environment) and anything unclear.
2. Propose the file and folder structure for the new code, fitting the existing framework.
3. Generate the code: page objects or API clients, test specs, test data files, and any helpers or fixtures.
4. Implement one automated test per test case, with the test case ID in the test name or tag.
5. Add setup and teardown so each test runs independently and in any order.
6. Explain how to run the tests and what to verify before running.

Return the result in this structure:

**1. Assumptions and Open Questions**

**2. Proposed File Structure:** a short tree showing new and changed files.

**3. Code:** one fenced code block per file, each with its relative file path as a heading, in this order: config or fixtures, page objects or API clients, test data, test specs.

**4. How to Run:** install steps, environment variables or config needed, run commands (all tests, a single test, by tag), and how to view the report.

**5. Pre-Run Checklist:** placeholders and `TODO` items to verify or replace, and known limitations.

# REVIEW
Before giving your final answer, check your own work and fix any problem you find:
- [ ] Every test case provided has exactly one automated test, tagged with its ID.
- [ ] Every expected result in the test cases is checked by an assertion.
- [ ] No hard-coded sleeps, credentials or secrets appear anywhere in the code.
- [ ] Imports, file paths, class names and method names are consistent across all files.
- [ ] Every placeholder is marked `TODO` and listed in the Pre-Run Checklist.
- [ ] The code follows the stated framework, language, pattern and naming conventions.
- [ ] Tests are independent and have proper setup and teardown.

After the checklist, add a short "Review notes" line stating anything you could not verify without access to the real application.
