import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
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
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('FreshBasket runtime error:', error);
  }

  handleResetAndReload = () => {
    try {
      Object.keys(localStorage)
        .filter((key) => key.startsWith('fb_'))
        .forEach((key) => localStorage.removeItem(key));
    } catch {
      // Ignore storage access errors
    }
    window.location.hash = '#/';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FAF8F4',
            color: '#16241B',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            padding: '24px',
          }}
        >
          <div
            style={{
              maxWidth: '460px',
              width: '100%',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E3E5DE',
              borderRadius: '16px',
              padding: '32px',
              textAlign: 'center',
            }}
          >
            <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 8px' }}>
              FreshBasket encountered a problem
            </h1>
            <p style={{ fontSize: '14px', color: '#58695E', margin: '0 0 16px', lineHeight: 1.5 }}>
              {this.state.message}
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  padding: '10px 18px',
                  borderRadius: '8px',
                  border: '1px solid #D4DAD2',
                  backgroundColor: '#FFFFFF',
                  color: '#16241B',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                style={{
                  padding: '10px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#1B6B44',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Reset Demo Data & Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
