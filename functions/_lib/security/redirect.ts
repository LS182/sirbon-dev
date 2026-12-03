/**
 * Validates OAuth / post-login redirect targets to prevent open-redirect manipulation.
 * Accepts only safe internal relative paths starting with a single '/'.
 */
export function validateRedirectPath(
  raw: string | null | undefined,
  defaultPath = '/account',
): { valid: boolean; path: string } {
  if (raw === null || raw === undefined || raw === '') {
    return { valid: true, path: defaultPath }
  }

  const trimmed = raw.trim()
  if (
    trimmed.length > 200 ||
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.includes('\\') ||
    /[\r\n\t\0]/.test(trimmed) ||
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
  ) {
    return { valid: false, path: defaultPath }
  }

  return { valid: true, path: trimmed }
}
