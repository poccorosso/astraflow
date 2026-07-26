# orbit memory

- Lesson**: Test suite has 2 pre-existing failures (SettingsContext, AccountTab) unrelated to config changes — don't let them distract from verifying the actual task diff.
- Verify CVE packages actually exist in `package.json` before attempting upgrades — this frontend-only project uses native `fetch()` and localStorage, not axios/jsonwebtoken/express.
- The test setup (`src/test/setup.js`) provides an in-memory `localStorage` polyfill because Node 26 + jsdom doesn't expose a working one — tests relying on localStorage must account for this.
- MSW mock handlers and frontend components were already fully implemented — future tasks may also have fully written code needing only verification/test/commit.
- `jira_issue` (context builder) fails without Atlassian config — use `jira_get_issue`/`jira_add_comment`/`jira_transition` instead, they work fine. ORBIT-13 already fixes a pagination-sort reset bug on top of this work.
- The project uses JSX/JS only, but CLI scripts in `scripts/` are expected as `.ts` (run via `tsx`) — a notable split. No lint/prettier config exists, so style conventions are implicit (existing files omit semicolons).
- TypeScript types in this repo are decorative — no `tsconfig.json` or `typescript` dependency exists despite the `.ts` file. The project pattern tolerates duplicated mock data (handlers.js vs scripts) rather than extracting shared modules — be aware of this when adding more data consumers.
- ORBIT-11 implementation was already committed on `developer` despite Jira status still showing "To Do" — always verify git log before assuming work needs doing.
- Non-obvious lesson**: ORBIT-14 describes refactoring `src/services/userService.ts` (820 lines), but that file doesn't exist and the project is JSX/JS not TS — the task is actually *creating* a new service layer from scratch, not refactoring existing code.
- `Avatar.jsx` already had `resolveUrl()` and `VITE_SERVER_URL` support — the fix was wiring `baseUrl` to all callers, not adding new URL resolution infrastructure.
- Repo lacks any git history (all files untracked), so `git_diff` is unusable; verify changes by reading files directly.
- The Jira described fixing existing avatar code, but no avatar/upload code existed — the task was implementing from scratch. Also, the Vite proxy targets port 8000 but the backend runs on 3000, so all API calls go direct via `API_CONFIG.ai_chat.baseUrl`, not through the proxy.The errors are all cascading from `tsc` being invoked on individual files without the project's `tsconfig.json` — no path aliases (`@/`), no JSX flag, no module resolution. The `ruff` errors are just a missing binary.
- Let me diagnose the root cause.Let me check the current state of the avatar file to see if there's a real code issue beyond the tsc invocation problem.All the errors are pre-existing, project-wide lint infrastructure issues, not code bugs I introduced. Here's the diagnosis:
- The `test` branch contains many files (App.jsx, test-utils, vite.config.js, etc.) not on `developer`/`orbit/*` branches — check it when `git status` shows a commit has files the working tree lacks.
