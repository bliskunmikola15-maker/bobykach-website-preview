import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) return this.props.fallback;
      return (
        <div
          role="alert"
          style={{
            minHeight: '50vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            padding: '2rem',
            textAlign: 'center'
          }}
        >
          <h2 style={{ color: 'var(--accent-terracotta)' }}>Ой! Щось зламалось</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Сталась несподівана помилка. Спробуй перезавантажити сторінку.
          </p>
          <button
            className="interactive"
            onClick={() => window.location.reload()}
            style={{
              padding: '0.8rem 2.2rem',
              borderRadius: '30px',
              backgroundColor: 'var(--accent-terracotta)',
              color: '#FFFFFF',
              fontSize: '1.05rem'
            }}
          >
            Перезавантажити
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
