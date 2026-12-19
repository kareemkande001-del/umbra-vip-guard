import React from 'react';
import {AlertCircle} from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {hasError: false, errorMessage: ''};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected portal error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyDetail = 'Please refresh the page or sign in again.';
      try {
        const parsed = JSON.parse(this.state.errorMessage) as {error?: string; operationType?: string};
        if (parsed?.error) {
          friendlyDetail = parsed.error.includes('Missing or insufficient permissions')
            ? 'Access denied by portal security rules. Please ensure you are signed in with a verified account authorized for this resource.'
            : parsed.error;
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div className="min-h-[60vh] flex items-center justify-center bg-[#F8F9FB] px-4 py-16">
          <div className="max-w-lg w-full p-8 rounded-lg bg-white border border-red-200 space-y-4">
            <div className="flex items-center gap-2.5 text-red-800">
              <AlertCircle className="w-6 h-6 shrink-0" aria-hidden="true" />
              <h2 className="font-display font-bold text-lg">Portal Session Notice</h2>
            </div>
            <p className="text-sm text-[#475569] leading-relaxed">{friendlyDetail}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-bold hover:bg-[#101116] cursor-pointer"
            >
              Reload Portal
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
