import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { PrimaryButton } from "./ui/Button";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("DemandOpt Observatory ErrorBoundary:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] flex items-center justify-center p-6 observatory-grain">
          <div className="max-w-md w-full surface-overlay rounded-[20px] p-8 text-center space-y-5">
            <div className="mx-auto w-12 h-12 rounded-[14px] bg-rose-400/12 border border-rose-400/30 flex items-center justify-center text-[var(--status-critical)]">
              <AlertTriangle size={22} strokeWidth={1.5} />
            </div>
            <div className="space-y-2">
              <p className="micro-label">Telemetry Interrupted</p>
              <h1 className="font-display text-3xl text-[var(--text-primary)]">
                Something drifted off course
              </h1>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {this.state.error?.message ||
                  "An unexpected rendering anomaly occurred in this module."}
              </p>
            </div>
            <PrimaryButton
              icon={RotateCcw}
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.href = "/dashboard";
              }}
            >
              Reload Observatory
            </PrimaryButton>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
