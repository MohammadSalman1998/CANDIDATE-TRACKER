/**
 * Response serializers.
 *
 * The shared package validates timestamps as ISO strings (JSON-friendly).
 * Prisma returns Date objects, so we normalize the API payloads here.
 *
 * Keep these functions small and reusable; controllers should call them before
 * returning payloads.
 */
type ApplicationWithAppliedAt = {
  applied_at: string | Date;
  [key: string]: unknown;
};

type WithTimestamps = {
  created_at?: string | Date;
  updated_at?: string | Date;
  deleted_at?: string | Date | null;
};

function toIsoString(value: string | Date) {
  return typeof value === 'string' ? value : value.toISOString();
}

export function serializeApplication<T extends ApplicationWithAppliedAt & WithTimestamps>(application: T) {
  return {
    ...application,
    applied_at: toIsoString(application.applied_at),
    ...(application.created_at ? { created_at: toIsoString(application.created_at) } : {}),
    ...(application.updated_at ? { updated_at: toIsoString(application.updated_at) } : {}),
  };
}

export function serializeCandidate<T extends WithTimestamps>(candidate: T) {
  return {
    ...candidate,
    ...(candidate.created_at ? { created_at: toIsoString(candidate.created_at) } : {}),
    ...(candidate.updated_at ? { updated_at: toIsoString(candidate.updated_at) } : {}),
    ...(candidate.deleted_at === null
      ? { deleted_at: null }
      : candidate.deleted_at
        ? { deleted_at: toIsoString(candidate.deleted_at) }
        : {}),
  };
}
