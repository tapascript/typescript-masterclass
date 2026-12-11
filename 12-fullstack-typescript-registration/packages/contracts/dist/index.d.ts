import { z } from "zod";
export declare const RegisterRequestSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodEmail;
    password: z.ZodString;
}, z.core.$strip>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export declare const UserResponseSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    email: z.ZodEmail;
    createdAt: z.ZodString;
}, z.core.$strip>;
export type UserResponse = z.infer<typeof UserResponseSchema>;
export declare const RegisterResponseSchema: z.ZodObject<{
    message: z.ZodString;
    user: z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        email: z.ZodEmail;
        createdAt: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>;
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;
export declare const ApiErrorSchema: z.ZodObject<{
    message: z.ZodString;
    fieldErrors: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>;
export type ApiError = z.infer<typeof ApiErrorSchema>;
