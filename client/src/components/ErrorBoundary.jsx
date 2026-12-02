import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <section className="card max-w-md p-8 text-center">
          <h1 className="text-xl font-semibold">This page could not be displayed</h1>
          <p className="mt-2 text-sm text-slate-500">Try loading it again.</p>
          <button
            type="button"
            className="btn-primary mt-5"
            onClick={() => this.setState({ hasError: false })}
          >
            Try again
          </button>
        </section>
      </main>
    );
  }
}
