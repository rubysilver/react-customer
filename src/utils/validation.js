const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEPHONE_REGEX = /^[\d\s+\-()]{0,20}$/;

export function validateEmail(value) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return 'Email is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export function validateTelephone(value) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  if (!TELEPHONE_REGEX.test(trimmed)) return 'Phone can only contain digits, spaces, +, -, ( ).';
  if (trimmed.replace(/\D/g, '').length < 6) return 'Please enter at least 6 digits.';
  return null;
}
