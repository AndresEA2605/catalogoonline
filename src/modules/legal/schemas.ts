import { z } from "zod";

export const LEGAL_REQUEST_TYPES = [
  "personal_data",
  "consumer",
  "service",
  "security",
  "other",
] as const;

export const LEGAL_REQUEST_STATUSES = [
  "received",
  "in_review",
  "responded",
  "closed",
] as const;

export const legalRequestSchema = z.object({
  fullName: z.string().trim().min(2, "Escribe tu nombre.").max(100),
  email: z.string().trim().email("Escribe un correo válido.").max(254),
  requestType: z.enum(LEGAL_REQUEST_TYPES),
  message: z
    .string()
    .trim()
    .min(20, "Describe la solicitud con al menos 20 caracteres.")
    .max(5000, "La solicitud no puede superar 5.000 caracteres."),
  privacyAcknowledged: z.literal("on", {
    error: "Debes confirmar que leíste el aviso de privacidad.",
  }),
});

export const updateLegalRequestStatusSchema = z.object({
  requestId: z.string().uuid("La solicitud no es válida."),
  status: z.enum(LEGAL_REQUEST_STATUSES),
});

export type LegalRequestType = (typeof LEGAL_REQUEST_TYPES)[number];
export type LegalRequestStatus = (typeof LEGAL_REQUEST_STATUSES)[number];

export const legalRequestTypeLabels: Record<LegalRequestType, string> = {
  personal_data: "Protección de datos personales",
  consumer: "Petición, queja o reclamo comercial",
  service: "Consulta o soporte del servicio",
  security: "Reporte de seguridad",
  other: "Otra solicitud",
};

export const legalRequestStatusLabels: Record<LegalRequestStatus, string> = {
  received: "Recibida",
  in_review: "En revisión",
  responded: "Respondida",
  closed: "Cerrada",
};
