import { z } from "zod";
import { emailSchema, loginSchema, passwordSchema, registerSchema } from "@supernova/shared";
export { loginSchema, registerSchema };
export const refreshSchema = z.object({ refreshToken: z.string().min(20).optional() });
export const forgotPasswordSchema = z.object({ email: emailSchema });
export const resetPasswordSchema = z.object({ token: z.string().min(20), password: passwordSchema });
export const googleSchema = z.object({ idToken: z.string().min(20) });
