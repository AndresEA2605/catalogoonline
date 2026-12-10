import { z } from "zod";

export const createAdminAccountSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "Ingresa el correo electrónico.")
      .email("Ingresa un correo electrónico válido.")
      .max(254, "El correo electrónico es demasiado largo."),
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres.")
      .max(128, "La contraseña no puede superar 128 caracteres."),
    confirmPassword: z.string().min(1, "Confirma la contraseña."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

export type CreateAdminAccountInput = z.infer<typeof createAdminAccountSchema>;

export const resetAccountPasswordSchema = z
  .object({
    userId: z.string().uuid("La cuenta seleccionada no es válida."),
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres.")
      .max(128, "La contraseña no puede superar 128 caracteres."),
    confirmPassword: z.string().min(1, "Confirma la contraseña."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });
