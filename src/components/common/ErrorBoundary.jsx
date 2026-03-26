import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        // You can also log the error to an error reporting service
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ errorInfo });
    }

    render() {
        if (this.state.hasError) {
            // You can render any custom fallback UI
            return (
                <div className="min-h-screen bg-black text-white p-10 flex flex-col items-center justify-center">
                    <h1 className="text-3xl font-bold text-red-500 mb-4">Something went wrong.</h1>
                    <p className="text-gray-400 mb-8">The application encountered a critical error.</p>

                    <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 max-w-2xl w-full overflow-auto">
                        <h2 className="text-xl font-mono text-aurum-gold mb-2">{this.state.error?.toString()}</h2>
                        <details className="text-xs text-gray-500 font-mono whitespace-pre-wrap">
                            {this.state.errorInfo?.componentStack}
                        </details>
                    </div>

                    <button
                        onClick={() => window.location.href = '/'}
                        className="mt-8 px-6 py-3 bg-aurum-gold text-black font-bold rounded-lg hover:bg-yellow-600 transition-colors"
                    >
                        Return to Home
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
