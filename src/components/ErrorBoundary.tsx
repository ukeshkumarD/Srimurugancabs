import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center p-6 bg-gradient-to-br from-[#F1ECE8] via-[#E8ECF2] to-[#E2EBF0]">
          <div className="liquid-glass max-w-md w-full rounded-[28px] p-6 text-center">
            <h1 className="text-[20px] font-bold text-[#171923]">
              Something went wrong
            </h1>
            <p className="text-[13.5px] text-[#596072] mt-2">
              Please refresh the page to continue booking with Sri Murugan Cabs.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="liquid-btn-primary mt-5 h-10 px-6 rounded-full text-[13.5px] font-semibold"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
