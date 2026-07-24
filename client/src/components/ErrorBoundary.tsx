import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(): State {
        return { hasError: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('Render error:', error, info.componentStack);
    }

    handleReload = () => {
        this.setState({ hasError: false });
        window.location.assign('/');
    };

    render() {
        if (!this.state.hasError) return this.props.children;

        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4" style={{ background: 'var(--bg-primary)' }}>
                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>Something went wrong.</p>
                <button onClick={this.handleReload} className="btn-primary">Reload</button>
            </div>
        );
    }
}
