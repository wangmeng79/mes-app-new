# MES App project instructions

## Project overview

- This is a React 19 + TypeScript + Vite application for an MES (manufacturing execution system).
- Use Ant Design 6 components and React Router 7.
- The UI is Chinese (`zh_CN`) and application messages should remain in Simplified Chinese unless the request explicitly asks otherwise.
- Source code uses the `src/*` path alias from [tsconfig.app.json](../tsconfig.app.json) and [vite.config.ts](../vite.config.ts).

## Repository layout

- `src/pages/` contains route-level screens.
- `src/components/` contains reusable feature UI and detail/form dialogs.
- `src/layouts/` contains the application shell and page layouts.
- `src/api/` contains API functions and wraps the shared Axios instance.
- `src/types/` contains shared DTO and domain TypeScript types.
- `src/auth/` contains authentication context, guards, hooks, and session utilities.
- `src/lib/axios.ts` defines the shared HTTP client and API endpoint registry.
- `src/App.tsx` registers routes and lazy-loaded pages.
- `src/theme/theme.ts` defines the Ant Design theme.

## Development conventions

- Prefer existing patterns in the nearest feature page or component.
- Use function components and named interfaces/types for component-specific form values and props.
- Keep route pages focused; place reusable UI in `src/components/` and data access in `src/api/`.
- Import shared modules through `src/...` for project-level references, while retaining relative imports where an existing file already uses them.
- Use TypeScript types explicitly for API requests/responses and form values. Use `import type` for type-only imports.
- Keep no-unused-locals and no-unused-parameters compliance; remove unused imports and variables.
- Match the existing formatting style: double quotes, semicolons, and two-space indentation.
- Do not add a new UI library or state-management package unless the task requires it and there is no suitable existing pattern.

## Ant Design and React patterns

- Configure locale globally in `src/App.tsx`; use Ant Design's `zhCN` locale.
- Use `Form.useForm<T>()` and `Form.Item` rules for form validation.
- Keep loading, disabled, reset, success, and error states visible in mutations.
- Use Ant Design `message` for action feedback and `Modal`/`Drawer` patterns already used for focused workflows.
- Use `Button loading={loading}` and guard repeated submissions through mutation loading state.
- Preserve `htmlType="submit"` on primary form submit buttons.
- Add appropriate `autoComplete` values for password and authentication fields.
- Use inline `style` or the theme only when needed; follow the surrounding component's existing layout conventions.

## Routing and authentication

- Register new protected routes under `AuthGuard` and the `MainLayout` route in `src/App.tsx`.
- Register lazy-loaded route pages in `src/App.tsx` and add the corresponding menu entry in `src/layouts/main-layout.tsx` when navigation is required.
- Use React Router navigation; prefer `navigate(...)` for programmatic in-app navigation and `Navigate` for route redirects.
- Authentication API calls belong in `src/api/auth.ts`.
- The access token is stored in `sessionStorage` and attached by the shared Axios request interceptor.
- Do not bypass `src/lib/axios.ts` for application API requests.
- Preserve the existing 401 behavior: unauthenticated users should be redirected to `/auth/sign-in`, except on the login request.

## API and error handling

- Add API endpoint strings to `endpoints` in `src/lib/axios.ts`, unless the endpoint is dynamic and should be represented by a helper function in that registry.
- Add typed functions in the matching `src/api/*.ts` module and import shared DTO types from `src/types/`.
- Reuse the shared Axios instance; do not create ad hoc Axios instances for normal application requests.
- Preserve loading cleanup with `try/catch/finally` or the equivalent pattern.
- Surface backend error details without exposing raw Axios objects or stack traces.
- If an API response shape is known to differ or contains ASP.NET `ModelState`, normalize it within the page/component or API helper and show a concise Chinese message.
- Do not silently swallow mutation or request errors.

## Forms and validation

- Use typed form interfaces and matching `Form.Item` names.
- Put required-field, length, format, and cross-field validation in the existing Ant Design `Form` rules.
- Use `dependencies` for validation that depends on another form field.
- Reset forms only after confirmed successful mutations; do not reset data on failure.
- Avoid treating whitespace or missing values as valid unless a domain rule says so.

## Security

- Never add credentials, tokens, private keys, or secret environment values to source files or instructions.
- Do not log passwords, access tokens, authorization headers, or other sensitive form data.
- Treat password fields and authentication responses as sensitive; preserve password autocomplete and masked inputs.
- Keep authorization checks on protected routes and the backend rather than relying only on UI visibility.

## Validation and commands

- Install dependencies with `npm install` only if `node_modules` is missing or the manifest/dependency lockfile changes.
- Run `npm run lint` after code changes.
- Run `npm run build` to verify TypeScript and Vite compilation.
- If a change affects only one page/component, use `npm run lint` and `npm run build` when the project has no focused test runner.
- Start the app with `npm run dev` for manual browser verification.
- Set `VITE_API_BASE_URL` appropriately for API-dependent manual testing; do not commit environment secrets.

## Change checklist

- Follow the closest existing implementation for route, form, table, modal, API, and error-handling patterns.
- Update route/menu definitions when adding or moving a protected screen.
- Update endpoint and DTO definitions together when changing an API contract.
- Update directly related documentation only when repository behavior or setup changes.
- Add or adjust tests only if a test framework or existing tests are present; do not invent an unrelated test setup.
- Before finishing, inspect the diff and run the smallest relevant validation commands.
