import { Component, type ReactNode } from "react";
import { Notice } from "./controls";

/** Contains crashes to the tool panel (e.g. a chunk that failed to load). */
export class ToolErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      const chunk = /dynamically imported module|Loading chunk|Failed to fetch/i.test(this.state.error.message);
      return (
        <Notice tone="error" title={chunk ? "This tool couldn't be loaded." : "Something went wrong in this tool."}>
          {chunk ? "Check your connection and reload the page." : "Use “Reset tool” above to start again."}
        </Notice>
      );
    }
    return this.props.children;
  }
}
