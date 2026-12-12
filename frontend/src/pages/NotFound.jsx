import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { PrimaryButton } from "../components/ui/Button";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] flex items-center justify-center p-6 observatory-grain">
      <div className="max-w-md w-full surface-raised rounded-[20px] p-8 text-center space-y-5">
        <div className="mx-auto w-12 h-12 rounded-[14px] bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-ink)]">
          <Compass size={22} strokeWidth={1.5} />
        </div>
        <div className="space-y-2">
          <p className="micro-label font-mono">Signal 404</p>
          <h1 className="font-display text-4xl text-[var(--text-primary)]">
            Uncharted coordinates
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            The route you requested isn&apos;t registered in DemandOpt AI. Return to the main
            command surface to continue.
          </p>
        </div>
        <div className="pt-1 flex justify-center">
          <Link to="/dashboard">
            <PrimaryButton icon={ArrowLeft}>Return to Overview</PrimaryButton>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
