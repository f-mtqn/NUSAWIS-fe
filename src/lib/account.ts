/** Aturan nama & kata sandi, sama dengan backend (app/schemas/user.py). */
export const NAME_MAX_LENGTH = 100;
export const PASSWORD_MAX_LENGTH = 72;
export const PASSWORD_HINT = "Minimal 8 karakter, wajib ada huruf kecil, huruf besar, angka, dan simbol.";

export function validateAccountName(name: string): string | undefined {
  const value = name.trim();
  if (value.length < 2) return "Nama minimal 2 karakter.";
  if (value.length > NAME_MAX_LENGTH) return `Nama maksimal ${NAME_MAX_LENGTH} karakter.`;
  return /[<>]/.test(value) ? "Nama tidak boleh memuat tanda < atau >." : undefined;
}

export function validateNewPassword(password: string): string | undefined {
  const strong =
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password);
  if (!strong) return PASSWORD_HINT;
  // Batas bcrypt dihitung dalam byte, bukan karakter
  return new TextEncoder().encode(password).length > PASSWORD_MAX_LENGTH
    ? `Kata sandi maksimal ${PASSWORD_MAX_LENGTH} byte.`
    : undefined;
}
