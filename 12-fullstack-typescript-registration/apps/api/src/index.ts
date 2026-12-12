import {
  RegisterRequestSchema,
  type RegisterRequest,
  type RegisterResponse,
  type UserResponse
} from "@demo/contracts";
import bcrypt from "bcryptjs";
import cors from "cors";
import express, { type Request, type Response } from "express";
import { randomUUID } from "node:crypto";

const app = express();
const PORT = Number(process.env.PORT ?? 4000);
const WEB_ORIGIN = process.env.WEB_ORIGIN ?? "http://localhost:5173";

app.use(cors({ origin: WEB_ORIGIN }));
app.use(express.json());

// Teaching demo only: in-memory storage resets whenever the API restarts.
// Use a database and unique constraints for a real application.
type StoredUser = UserResponse & { passwordHash: string };
const users = new Map<string, StoredUser>();

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.post("/api/register", async (req: Request, res: Response) => {
  // req.body is untrusted runtime data. A TypeScript annotation cannot validate it.
  const parsed = RegisterRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(parsed.error.flatten().fieldErrors).map(([field, messages]) => [field, messages?.[0] ?? "Invalid value"])
    );
    return res.status(400).json({ message: "Please check the submitted details.", fieldErrors });
  }

  const input: RegisterRequest = parsed.data;
  const existingUser = [...users.values()].find((user) => user.email === input.email);

  if (existingUser) {
    return res.status(409).json({ message: "An account with this email already exists." });
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user: StoredUser = {
    id: randomUUID(),
    name: input.name,
    email: input.email,
    createdAt: new Date().toISOString(),
    passwordHash
  };
  users.set(user.id, user);

  // Explicitly construct the public response; never serialize StoredUser.
  const response: RegisterResponse = {
    message: "Your account has been created successfully.",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    }
  };

  return res.status(201).json(response);
});

app.use((error: unknown, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error(error);
  return res.status(500).json({ message: "An unexpected server error occurred." });
});

app.listen(PORT, () => {
  console.log(`API listening at http://localhost:${PORT}`);
});
