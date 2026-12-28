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
    let readable = error.message || 'Đã xảy ra lỗi không mong muốn.';
    try {
      const parsed = JSON.parse(readable) as { error?: string; path?: string };
      if (parsed && parsed.error) {
        readable = `Lỗi dữ liệu (${parsed.path || 'Firestore'}): ${parsed.error}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error): void {
    console.error('astra UI boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFEF3] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E6E8EE] rounded-2xl p-6 text-center">
            <h1 className="text-xl font-bold text-[#141418] mb-2">Có sự cố tạm thời</h1>
            <p className="text-sm text-[#52525E] mb-5 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#EF3D8B] text-white text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
