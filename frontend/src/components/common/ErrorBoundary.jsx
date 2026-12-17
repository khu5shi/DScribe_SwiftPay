import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

/**
 * Top-level error boundary to catch unexpected render errors gracefully.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-semibold text-slate-900">Something went wrong</h1>
            <p className="mt-2 text-sm text-slate-600">
              An unexpected error occurred while rendering this page. Your saved transaction
              history is safe.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#635BFF] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#5249e5]"
            >
              Return to checkout
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
