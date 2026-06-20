import { z } from "zod";

// Login form contract — validated on the client (Antd form) AND again on the
// server in the /api/auth/login route handler. Same schema, two places.
export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// What the BFF returns to the browser after a successful login. Deliberately
// free of any token — the browser never receives the access/org tokens.
export interface SessionUser {
  userId?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
}
