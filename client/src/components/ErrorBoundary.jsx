import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-zinc-50 p-6">
          <div className="max-w-md rounded-lg border border-zinc-200 bg-white p-6 text-center shadow-soft">
            <h1 className="text-xl font-semibold text-zinc-950">Something broke</h1>
            <p className="mt-2 text-sm text-zinc-600">
              Refresh the page and try again. Unsaved form changes may need to be re-entered.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
            >
              Refresh
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
