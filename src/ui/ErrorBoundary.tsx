import { Component, type ReactNode } from 'react';

/** A page that throws shows this instead of a blank screen. Keyed by route, so navigating resets it. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error(error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="crash">
        <h1>Something broke on this page.</h1>
        <p className="muted">{this.state.error.message}</p>
        <p>
          <a href="#/" onClick={() => this.setState({ error: null })}>
            Back to the roadmap
          </a>{' '}
          · <button className="ghost-btn" onClick={() => location.reload()}>Reload</button>
        </p>
      </div>
    );
  }
}
