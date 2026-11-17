import * as z from "zod";

export const PERSON_NAME = /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u;

export const RegisterUserSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name is required")
    .regex(PERSON_NAME, "Use letters only (any language)")
    .max(30, "First name is too long"),
  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required")
    .regex(PERSON_NAME, "Use letters only (any language)")
    .max(30, "Last name is too long"),
  username: z
    .string()
    .trim()
    .min(1, "Username is required")
    .min(5, "Username is too short")
    .max(30, "Username is too long")
    .regex(/^[^\s@]+$/, "Username can't contain spaces or @"),
  email: z.email("Invalid email address").min(1, "Email is required"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Use at least 8 characters")
    .max(128, "That password is too long"),
});

export const LoginUserSchema = z.object({
  identifier: z.string().min(1, "Email or Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterUserForm = z.infer<typeof RegisterUserSchema>;
export type LoginUserForm = z.infer<typeof LoginUserSchema>;
