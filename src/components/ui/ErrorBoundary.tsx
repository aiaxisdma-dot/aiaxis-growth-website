import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackMessage?: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error): void {
    console.error('UI ErrorBoundary caught:', error.message);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-[#DCE1EC] bg-[#F8F9FC] p-6 text-center text-sm text-[#4D5A73]">
          {this.props.fallbackMessage ?? 'This section could not load right now. Please refresh and try again.'}
        </div>
      );
    }

    return this.props.children;
  }
}
