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
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-sky-50 p-6">
          <div className="max-w-md w-full rounded-3xl bg-white p-6 shadow-xl border border-sky-200 text-center">
            <h1 className="text-xl font-extrabold text-slate-900 mb-2">
              SALIM &amp; SAFINA — MAGIC WORLD
            </h1>
            <p className="text-sm text-slate-600 mb-4">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-sky-600 text-white font-bold text-sm cursor-pointer"
            >
              Перезагрузить игру
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
