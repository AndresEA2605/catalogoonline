export function isExpectedUnauthenticatedError(error: { status?: number | null }) {
  return (
    typeof error.status === "number" &&
    error.status >= 400 &&
    error.status < 500 &&
    error.status !== 429
  );
}
