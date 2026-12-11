import { useState, type SubmitEvent } from "react";
import { z } from "zod";
import {
  RegisterRequestSchema,
  RegisterResponseSchema,
  type RegisterRequest,
  type ApiError,
  type UserResponse
} from "@demo/contracts";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

type FormValues = RegisterRequest;
type FormErrors = Partial<Record<keyof FormValues, string>>;

type SubmissionState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; user: UserResponse; message: string }
  | { status: "error"; message: string };

const initialValues: FormValues = { name: "", email: "", password: "" };

export default function App() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submission, setSubmission] = useState<SubmissionState>({ status: "idle" });

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmission({ status: "idle" });
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    // Client-side validation improves UX. The backend repeats validation because
    // browser validation is not a security boundary.
    const parsed = RegisterRequestSchema.safeParse(values);
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      setErrors({
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0]
      });
      return;
    }

    setErrors({});
    setSubmission({ status: "submitting" });

    try {
      const response = await fetch(`${API_URL}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data satisfies RegisterRequest)
      });

      const body: unknown = await response.json();

      if (!response.ok) {
        const apiError = body as ApiError;
        if (apiError.fieldErrors) {
          setErrors(apiError.fieldErrors as FormErrors);
        }
        setSubmission({ status: "error", message: apiError.message ?? "Registration failed." });
        return;
      }

      // Validate the response too: a TypeScript annotation alone cannot check JSON.
      const result = RegisterResponseSchema.parse(body);
      setSubmission({ status: "success", user: result.user, message: result.message });
      setValues(initialValues);
    } catch {
      setSubmission({ status: "error", message: "Cannot reach the API. Is the backend running?" });
    }
  }

  return (
    <main className="page-shell">
      <section className="card">
        <div className="eyebrow">FULL-STACK TYPESCRIPT DEMO</div>
        <h1>Create your account</h1>
        <p className="intro">A React form, a shared Zod contract, and an Express API—all using TypeScript.</p>

        {submission.status === "success" ? (
          <div className="success-panel" role="status">
            <div className="success-icon">✓</div>
            <h2>You're registered, {submission.user.name}!</h2>
            <p>{submission.message}</p>
            <div className="user-details">
              <span>USER ID</span><code>{submission.user.id}</code>
              <span>EMAIL</span><strong>{submission.user.email}</strong>
            </div>
            <button className="secondary-button" onClick={() => setSubmission({ status: "idle" })}>Register another user</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="name">Full name</label>
            <input id="name" autoComplete="name" value={values.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Jane Doe" />
            {errors.name && <p className="field-error">{errors.name}</p>}

            <label htmlFor="email">Email address</label>
            <input id="email" type="email" autoComplete="email" value={values.email} onChange={(event) => updateField("email", event.target.value)} placeholder="jane@example.com" />
            {errors.email && <p className="field-error">{errors.email}</p>}

            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="new-password" value={values.password} onChange={(event) => updateField("password", event.target.value)} placeholder="At least 8 characters" />
            {errors.password && <p className="field-error">{errors.password}</p>}

            {submission.status === "error" && <p className="form-error" role="alert">{submission.message}</p>}

            <button className="primary-button" type="submit" disabled={submission.status === "submitting"}>
              {submission.status === "submitting" ? "Creating account…" : "Create account"}
            </button>
          </form>
        )}
        <p className="footnote">Demo note: users are stored in memory. Restarting the API clears the demo data.</p>
      </section>
      <aside className="concept-note">
        <strong>What this demonstrates</strong>
        <span>One shared schema</span>
        <span>Types inferred from Zod</span>
        <span>Validation on both sides</span>
        <span>Explicit API response contract</span>
      </aside>
    </main>
  );
}
