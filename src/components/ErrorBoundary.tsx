import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while loading this section.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error && typeof parsed.error === 'string') {
          if (parsed.error.includes('Missing or insufficient permissions')) {
            friendly =
              'Access to this resource requires administrator permissions. Please sign in with an authorized account.';
          } else if (parsed.error.includes('Quota exceeded')) {
            friendly =
              'The database reached its daily free-tier read quota. Cached site content remains available.';
          }
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div className="min-h-screen bg-[#FBF9F5] text-[#181A18] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E4DFD3] p-8 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#145233]">
              Eagles Wings Network
            </p>
            <h1 className="font-serif text-2xl font-medium text-[#181A18]">
              We encountered an unexpected issue.
            </h1>
            <p className="text-sm text-[#3F433E] leading-relaxed">{friendly}</p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.hash = '#/';
                }}
                className="px-4 py-2.5 bg-[#145233] hover:bg-[#0E3D25] text-white text-sm font-semibold rounded-md cursor-pointer"
              >
                Return Home
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2.5 border border-[#D4CEC0] text-sm font-semibold text-[#181A18] hover:bg-[#F2EFE7] rounded-md cursor-pointer"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
