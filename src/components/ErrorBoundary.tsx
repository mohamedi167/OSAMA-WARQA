import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application error caught by ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-dvh bg-[#6D0F24] text-[#F6E7BD] flex items-center justify-center p-6 text-center font-amiri"
        >
          <div className="max-w-sm space-y-4">
            <h1 className="font-ruqaa text-3xl text-[#D4AF37]">حدث خطأ بسيط</h1>
            <p className="text-base leading-relaxed text-[#F6E7BD]/90">
              من فضلك أعد تحميل الصفحة لفتح دعوة الفرح من جديد.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="gold-button px-6 py-2.5 rounded-full text-sm font-bold cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
