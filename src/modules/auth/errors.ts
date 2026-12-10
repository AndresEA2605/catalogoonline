interface AuthErrorLike {
  code?: string;
  message?: string;
}

export function mapAuthErrorMessage(error: AuthErrorLike | null | undefined): string {
  if (!error) {
    return "Ocurrió un error inesperado al autenticar. Intenta nuevamente.";
  }

  const code = error.code?.toLowerCase() ?? "";
  const message = error.message?.toLowerCase() ?? "";

  if (code === "invalid_credentials" || message.includes("invalid login credentials")) {
    return "Correo electrónico o contraseña incorrectos.";
  }

  if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
    return "Debes confirmar tu correo electrónico antes de iniciar sesión. Revisa tu bandeja de entrada.";
  }

  if (code === "user_already_exists" || message.includes("user already registered")) {
    return "Ya existe una cuenta registrada con este correo electrónico.";
  }

  if (code === "weak_password" || message.includes("password should be at least")) {
    return "La contraseña es demasiado débil. Usa al menos 8 caracteres.";
  }

  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
    return "Demasiados intentos en poco tiempo. Espera unos minutos e intenta de nuevo.";
  }

  if (code === "signup_disabled") {
    return "El acceso es solo por invitación. Solicita que habiliten tu cuenta después de contratar CATALOGO.";
  }

  if (message.includes("provider is not enabled")) {
    return "El proveedor de autenticación seleccionado no está habilitado en Supabase.";
  }

  return "No pudimos completar la solicitud. Verifica tus datos e intenta nuevamente.";
}
