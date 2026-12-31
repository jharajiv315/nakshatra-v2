"use client";

import React, { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  label?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (process.env.NODE_ENV !== "production") {
      console.error(
        `[ErrorBoundary${this.props.label ? `:${this.props.label}` : ""}]`,
        error,
        info.componentStack
      );
    }
  }

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }

      return (
        <div
          role="region"
          aria-label={this.props.label ?? "Fallback content"}
          className="rounded-lg border border-[#e8c987]/25 bg-[#0e1438]/70 p-6 text-sm text-[#c8c4bc]"
        >
          This visual module could not load on this device, while the rest of
          the page remains fully interactive.
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
