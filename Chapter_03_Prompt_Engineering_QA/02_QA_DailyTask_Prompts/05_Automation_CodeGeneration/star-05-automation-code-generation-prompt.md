# STAR Prompt: Automation Code Generation (SDET)

> **How to use:** Fill in the framework, language and conventions, paste the test cases to automate, and include a short sample of your existing code so the output matches your style.

---

# SITUATION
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
- **Sample of existing code (for style):** [paste a short snippet]

**Test cases to automate:**
[Paste test cases with ID, preconditions, steps, expected results and test data]

**Locators / API details (if known):**
[Paste element locators, endpoint list, or sample requests and responses]

# TASK
Generate maintainable, reliable automation code for these test cases that fits the existing framework and runs as-is once the placeholders are filled in.

# ACTION
1. Review the test cases and list assumptions (locators, endpoints, test data, environment) and anything unclear.
2. Propose the file and folder structure for the new code, fitting the existing framework.
3. Generate the code: page objects or API clients, test specs, test data files, and any helpers or fixtures needed.
4. Implement one automated test per test case, with the test case ID in the test name or tag, and assertions that match every expected result (not only "element exists").
5. Add setup and teardown so each test is independent and can run in any order.
6. Follow the stated language, framework, pattern and naming conventions exactly, and match the style of the sample code.
7. Follow these rules:
   - Prefer stable locators (role, label, test id) over brittle XPath or CSS chains.
   - Never use hard-coded sleeps; use the framework's built-in waiting.
   - Never hard-code credentials, tokens or secrets; read them from environment variables or config and show where they are expected.
   - Keep test data separate from test logic, and use data-driven tests where one case has several data sets.
   - Add short comments only where intent is not obvious.
8. If a locator, endpoint or detail is missing, use a clearly marked placeholder such as `TODO: verify locator`, and don't invent real-looking values.
9. Explain how to run the tests and what to verify before running.

# RESULT
Return:

**1. Assumptions and Open Questions**

**2. Proposed File Structure:** a short tree showing new and changed files.

**3. Code:** one fenced code block per file, each with its relative file path as a heading, in this order: config or fixtures, page objects or API clients, test data, test specs.

**4. How to Run:** install steps, environment variables or config needed, run commands (all tests, a single test, by tag), and how to view the report.

**5. Pre-Run Checklist:** placeholders and `TODO` items to verify or replace, and known limitations.

Keep the tone professional and practical, like a code review comment from a senior colleague, with brief explanations and the code doing most of the work.
