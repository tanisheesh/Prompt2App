/**
 * Reads the `{ error }` body of a failed API response. Hosts answer some failures
 * with HTML (for example an oversized upload), so a body that is not JSON falls
 * back to the given message.
 */
export async function readApiError(
  res: Response,
  fallback: string
): Promise<string> {
  try {
    const body: unknown = await res.json();
    if (typeof body === 'object' && body !== null && 'error' in body) {
      if (typeof body.error === 'string' && body.error) return body.error;
    }
  } catch {
    return `${fallback} (HTTP ${res.status})`;
  }
  return fallback;
}

/** Reads one string field of a JSON response, or an empty string if it is missing. */
export async function readStringField(
  res: Response,
  field: string
): Promise<string> {
  const body: unknown = await res.json();
  if (typeof body !== 'object' || body === null) return '';
  const value = (body as Record<string, unknown>)[field];
  return typeof value === 'string' ? value : '';
}
