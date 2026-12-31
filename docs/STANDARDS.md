Coding standards
Apply these rules to all changes in the TypeScript frontend and Python backend.
Readability and design
1. Keep changes focused. Edit only what the task requires. Avoid unrelated refactoring, formatting, and dependency upgrades.
2. Name things clearly. Choose names that reveal purpose. Follow the project’s naming conventions, such as isLoading in TypeScript and is_loading in Python.
3. Keep functions focused. Give each function or method one purpose. Split it when separate steps become hard to follow.
4. Explain why. Use clear names and control flow to show what the code does. Keep comments brief and explain non-obvious decisions or constraints.
5. Remove dead code. Delete code your change makes obsolete. Avoid leaving commented-out implementations.
6. Separate responsibilities. Keep UI rendering, business rules, and data access distinct. Introduce shared abstractions only when a concrete need emerges.
Types, security, and API behavior
7. Use meaningful types. Avoid TypeScript any. Use unknown and narrow it for untrusted values. Annotate Python function parameters and return values.
8. Validate inputs on the backend. Check required fields, types, and allowed values before processing requests, even when the frontend already validates them.
9. Enforce permissions on the server. For each protected action, verify that the caller may perform it on the requested resource.
10. Protect secrets. Keep credentials out of source code, frontend bundles, logs, and test fixtures. Load real secrets from server-side configuration.
11. Keep API changes coordinated. When changing request or response formats, update affected clients, tests, and documentation together. Flag breaking changes before implementation.
12. Handle errors explicitly. Catch only errors you can handle. Give users actionable messages and keep stack traces and sensitive details out of responses.
Testing and verification
13. Test changed behavior. Cover the expected outcome and a relevant failure case. For bug fixes, add a regression test that fails before the fix.
14. Test observable behavior. Assert user-visible results, API responses, or other public outcomes. Avoid relying on private methods or internal call order.
15. Verify before handoff. Run the project’s formatter, linter, type checker, and relevant tests. Report failures and skipped checks with reasons. Never disable checks to make a build pass.