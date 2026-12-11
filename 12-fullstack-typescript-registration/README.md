# Full-Stack TypeScript Registration Demo

A teaching project for the episode **How TypeScript Connects Your Frontend and Backend**.

It demonstrates:

- React + TypeScript frontend.
- Node.js + Express + TypeScript backend.
- A shared workspace package containing Zod schemas and inferred TypeScript types.
- Client-side validation for user experience and server-side validation at the trust boundary.
- Explicit request and response contracts.
- A public user response that never exposes the password or password hash.

## Requirements

- Node.js 20 or newer
- npm 10 or newer

## Run the project

From the repository root:

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The API runs at `http://localhost:4000`.

To type-check all workspaces:

```bash
npm run typecheck
```

To build all workspaces:

```bash
npm run build
```

## Project structure

```text
apps/
  web/                 React + TypeScript application
    src/App.tsx        Registration form and API call
  api/                 Express + TypeScript API
    src/index.ts       Registration endpoint and in-memory store
packages/
  contracts/           Shared Zod schemas and inferred types
    src/index.ts       Request, response and error contracts
```

## Walkthrough: follow one registration request

1. **Shared contract** — Open `packages/contracts/src/index.ts`.
   - `RegisterRequestSchema` is the runtime schema.
   - `RegisterRequest` is inferred from that schema using `z.infer`.
   - `RegisterResponseSchema` describes the public API response.
2. **Frontend form** — Open `apps/web/src/App.tsx`.
   - `values` is typed as `RegisterRequest`.
   - The form validates with `RegisterRequestSchema.safeParse`.
   - It sends JSON to `POST /api/register`.
   - The response starts as `unknown` and is validated with `RegisterResponseSchema.parse`.
3. **Backend boundary** — Open `apps/api/src/index.ts`.
   - `req.body` is untrusted runtime data.
   - The same schema validates it again on the server.
   - The password is hashed before storage.
   - The response is explicitly mapped to `RegisterResponse`, excluding the password and password hash.

## Important Technical Points

### Shared types do not travel over HTTP

The browser and API import the same contract package at build time. HTTP still carries JSON, not TypeScript types.

### Type annotations do not validate runtime data

Typing a request body does not prove that a client sent valid data. The backend must parse and validate the actual payload.

### Validate on both sides for different reasons

Frontend validation improves user experience. Backend validation is mandatory because clients can be bypassed or modified.

### Request and response shapes are different

The registration request contains a password. The public response must not. The API explicitly constructs a safe response object.

## Useful API check

Health check:

```bash
curl http://localhost:4000/api/health
```

Registration:

```bash
curl -X POST http://localhost:4000/api/register \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"correct-horse-123"}'
```

Try submitting an invalid email, a short password, and the same email twice to observe validation and conflict handling.
