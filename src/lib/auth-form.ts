const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function emailError(email: string): string | null {
  const value = email.trim();
  if (!value) return "Email is required.";
  if (!EMAIL_RE.test(value)) return "Enter a valid email address.";
  return null;
}

export function signInErrors(email: string, password: string): { email?: string; password?: string } {
  const errors: { email?: string; password?: string } = {};
  const emailMessage = emailError(email);
  if (emailMessage) errors.email = emailMessage;
  if (!password) errors.password = "Password is required.";
  return errors;
}

export function signUpErrors(fields: {
  name: string;
  email: string;
  password: string;
  confirm: string;
}): { name?: string; email?: string; password?: string; confirm?: string } {
  const errors: { name?: string; email?: string; password?: string; confirm?: string } = {};
  if (fields.name.trim().length < 2) errors.name = "Enter your full name.";
  const emailMessage = emailError(fields.email);
  if (emailMessage) errors.email = emailMessage;
  if (fields.password.length < 8) errors.password = "Use at least 8 characters.";
  if (!fields.confirm) errors.confirm = "Confirm your password.";
  else if (fields.confirm !== fields.password) errors.confirm = "Passwords do not match.";
  return errors;
}
