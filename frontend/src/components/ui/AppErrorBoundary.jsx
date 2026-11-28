import React from 'react';
import BrandLogo from './BrandLogo';
import Button from './Button';
import { AlertCircle, RefreshCw, Home as HomeIcon } from 'lucide-react';

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[AppErrorBoundary caught an error]:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#FFF9F5] select-text">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-[#EEEEEE] shadow-xl p-6 sm:p-8 text-center space-y-5 animate-in fade-in">
            <div className="flex justify-center">
              <BrandLogo size="md" imageClassName="h-10 w-10 sm:h-12 sm:w-12" />
            </div>

            <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 border border-red-200 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6 stroke-[2.2]" />
            </div>

            <div className="space-y-1.5">
              <h2 className="font-['Arial',_Helvetica,_sans-serif] text-xl font-bold text-[#242424]">
                {this.props.title || 'Something went temporarily wrong'}
              </h2>
              <p className="text-xs sm:text-sm text-[#666666] leading-relaxed max-w-md mx-auto">
                {this.props.message ||
                  'The view encountered an unexpected issue while rendering. Your data is safe.'}
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 bg-red-50/70 rounded-xl border border-red-200 text-left text-xs font-mono text-red-700 overflow-x-auto max-h-32">
                {String(this.state.error?.message || this.state.error)}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={this.handleReset}
                className="w-full sm:w-auto font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Try Again</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => {
                  window.location.href = '/';
                }}
                className="w-full sm:w-auto font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <HomeIcon className="w-4 h-4" />
                <span>Back to Home</span>
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
