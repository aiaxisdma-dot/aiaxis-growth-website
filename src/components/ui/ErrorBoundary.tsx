import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackMessage?: string;
  showReloadButton?: boolean;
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
        <div
          className={`flex flex-col items-center justify-center gap-4 text-center text-sm text-[#4D5A73] ${
            this.props.showReloadButton
              ? 'min-h-screen bg-[#F6F7FA] p-6'
              : 'rounded-2xl border border-[#DCE1EC] bg-[#F8F9FC] p-6'
          }`}
        >
          <p className="max-w-md text-[#051635] font-medium">
            {this.props.fallbackMessage ??
              'This section could not load right now. Please refresh and try again.'}
          </p>
          {this.props.showReloadButton ? (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-[#051635] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#0037B1] transition-colors"
            >
              Reload Page
            </button>
          ) : null}
        </div>
      );
    }

    return this.props.children;
  }
}
