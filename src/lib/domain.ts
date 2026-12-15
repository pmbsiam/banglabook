export const SOCIALIZOR_DOMAIN = 'socializor.xyz';

export function resolveLoginEmail(input: string): string {
  const normalized = input.trim().toLowerCase();
  if (normalized.endsWith(`@${SOCIALIZOR_DOMAIN}`)) {
    const localPart = normalized.slice(0, normalized.indexOf('@'));
    return `${localPart}@gmail.com`;
  }
  return normalized;
}
