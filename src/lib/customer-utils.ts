/** Normalize Ghana/local phone numbers for lookup keys (digits only, 233…). */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 9) return null;

  if (digits.startsWith('233') && digits.length >= 12) {
    return digits.slice(0, 12);
  }
  if (digits.startsWith('0') && digits.length >= 10) {
    return `233${digits.slice(1)}`;
  }
  if (digits.length === 9) {
    return `233${digits}`;
  }
  if (digits.startsWith('233')) {
    return digits;
  }
  return digits.length >= 10 ? digits : null;
}

export function normalizeEmail(raw: string): string | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || !trimmed.includes('@')) return null;
  return trimmed;
}

export function isEmailQuery(query: string): boolean {
  return query.trim().includes('@');
}

/** Build alternate phone strings that might appear in legacy order formData. */
export function phoneLookupVariants(normalized: string): string[] {
  const variants = new Set<string>([normalized]);
  if (normalized.startsWith('233') && normalized.length >= 12) {
    const local = `0${normalized.slice(3)}`;
    variants.add(local);
    variants.add(normalized.slice(3));
    variants.add(`+${normalized}`);
  }
  return Array.from(variants);
}
