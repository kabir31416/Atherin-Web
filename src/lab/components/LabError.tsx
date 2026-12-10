import { LabApiError } from "../api";
import { Notice } from "./controls";

/** Honest error states for server-side checks. */
const LabError = ({ error }: { error: Error }) => {
  if (error instanceof LabApiError) {
    if (error.kind === "unavailable")
      return (
        <Notice tone="warn" title="Server checks unavailable">
          {error.message} Browser-only tools in the Lab keep working.
          {error.status === undefined || error.status === 404 || error.status === 200 ? " Site operators: deploy the Lab API described in docs/ATHERIN_DEVELOPER_LAB.md." : ""}
        </Notice>
      );
    if (error.kind === "rate-limited") return <Notice tone="warn" title="Slow down">{error.message}</Notice>;
    if (error.kind === "blocked") return <Notice tone="error" title="Request refused">{error.message}</Notice>;
    if (error.kind === "timeout") return <Notice tone="warn" title="Timed out">{error.message}</Notice>;
    return <Notice tone="error" title={error.kind === "invalid" ? "Check your input" : "Check failed"}>{error.message}</Notice>;
  }
  return <Notice tone="error">{error.message}</Notice>;
};

export default LabError;
