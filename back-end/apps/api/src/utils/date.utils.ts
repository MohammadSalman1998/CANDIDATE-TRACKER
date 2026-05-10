/**
 * Date helpers used by the API.
 *
 * `parseDate` accepts an ISO-like date string and returns a Date or `undefined`
 * (controllers use it for `applied_at` and date range filters).
 */
export function parseDate(value?: string): Date | undefined {
  if (!value) {
    return undefined;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return date;
}
