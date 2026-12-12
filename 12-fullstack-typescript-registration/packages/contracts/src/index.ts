import { z } from "zod";

// Shared request contract: the browser and API validate against this schema.
export const RegisterRequestSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters").max(80),
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(72)
});

// Infer the TypeScript type from the runtime schema: one source of truth.
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

// Never include password or passwordHash in a public user response.
export const UserResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  createdAt: z.string()
});
export type UserResponse = z.infer<typeof UserResponseSchema>;

export const RegisterResponseSchema = z.object({
  message: z.string(),
  user: UserResponseSchema
});
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;

export const ApiErrorSchema = z.object({
  message: z.string(),
  fieldErrors: z.record(z.string(), z.string()).optional()
});
export type ApiError = z.infer<typeof ApiErrorSchema>;
