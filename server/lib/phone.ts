export function normalizePhone(
  raw: string | undefined | null,
  callingCode?: string,
): string {
  const value = (raw ?? '').trim();
  if (!value) return '';
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';

  if (value.startsWith('+')) return `+${digits}`;
  if (digits.startsWith('00')) return `+${digits.slice(2)}`;

  const code = (callingCode ?? '').replace(/\D/g, '');
  if (!code) return digits;
  if (digits.startsWith(code) && digits.length - code.length >= 7)
    return `+${digits}`;
  return `+${code}${digits.replace(/^0+/, '')}`;
}

export function callingCodeOf(
  phone: string | undefined | null,
): string | undefined {
  const match = (phone ?? '').trim().match(/^(?:\+|00)(\d{1,3})[\s.-]/);
  return match?.[1];
}
