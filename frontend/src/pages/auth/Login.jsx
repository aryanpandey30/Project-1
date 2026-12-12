import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  ArrowRight,
  User,
  Lock,
  TrendingUp,
  ShieldCheck,
  Zap,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import InputField from "../../components/common/InputField";
import { PrimaryButton } from "../../components/ui/Button";

const AuthBrandShowcase = () => (
  <div className="hidden lg:flex lg:w-[52%] relative flex-col justify-between p-12 bg-[#0D1222] border-r border-white/[0.075] overflow-hidden">
    {/* Restrained Midnight radial atmosphere */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-[#7957FF]/12 blur-3xl"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-32 right-0 w-[440px] h-[440px] rounded-full bg-[#42D6FF]/8 blur-3xl"
    />

    {/* Brand Logo */}
    <div className="relative z-10 flex items-center gap-3">
      <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#7957FF] to-[#5B3FD9] text-white shadow-[0_6px_20px_rgba(121,87,255,0.4)]">
        <BrainCircuit size={21} />
        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#42D6FF] border-2 border-[#0D1222]" />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-base text-[#F4F5FF] tracking-tight">
            DemandOpt
          </span>
          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#42D6FF]/15 text-[#42D6FF] border border-[#42D6FF]/25">
            AI
          </span>
        </div>
        <p className="text-xs text-[#69758D]">Enterprise Inventory Intelligence</p>
      </div>
    </div>

    {/* Hero Copy + Abstract Forecast Visualization */}
    <div className="relative z-10 max-w-lg space-y-7 my-auto py-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7957FF]/12 border border-[#7957FF]/25 text-xs font-medium text-[#9177FF]">
          <Sparkles size={12} />
          Predictive Supply Chain Intelligence
        </span>
        <h1 className="text-3xl xl:text-[36px] font-semibold text-[#F4F5FF] tracking-tight leading-[1.18]">
          Forecast demand with precision. Optimize every unit in stock.
        </h1>
        <p className="text-sm text-[#9BA6BD] leading-relaxed">
          Unify historical sales telemetry, Holt-Winters seasonal modeling, and automated EOQ
          replenishment into a single real-time command center.
        </p>
      </div>

      {/* Subtle Abstract Time-Series Artwork */}
      <div className="rounded-[16px] border border-white/[0.08] bg-[#131A2B]/85 p-5 shadow-[0_18px_50px_-15px_rgba(0,0,0,0.75)]">
        <div className="flex items-center justify-between text-xs mb-3">
          <span className="font-mono text-[#9BA6BD]">DEMAND TRAJECTORY · 95% CI</span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[#42D6FF]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#42D6FF]" />
            ENSEMBLE MODEL
          </span>
        </div>

        <svg
          viewBox="0 0 420 110"
          className="w-full h-28 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="authBand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#42D6FF" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#42D6FF" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="authHist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7957FF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#7957FF" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1="0" y1="25" x2="420" y2="25" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
          <line x1="0" y1="55" x2="420" y2="55" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
          <line x1="0" y1="85" x2="420" y2="85" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />

          {/* Historical area */}
          <path
            d="M 0 82 C 45 78, 70 60, 115 65 C 155 70, 185 45, 235 48 L 235 105 L 0 105 Z"
            fill="url(#authHist)"
          />

          {/* Confidence interval band */}
          <path
            d="M 235 48 C 290 36, 350 22, 420 12 L 420 44 C 350 48, 290 52, 235 48 Z"
            fill="url(#authBand)"
          />

          {/* Historical curve */}
          <path
            d="M 0 82 C 45 78, 70 60, 115 65 C 155 70, 185 45, 235 48"
            fill="none"
            stroke="#7957FF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Forecast boundary */}
          <line
            x1="235"
            y1="10"
            x2="235"
            y2="100"
            stroke="rgba(255,255,255,0.16)"
            strokeDasharray="4 4"
          />

          {/* Forecast curve */}
          <path
            d="M 235 48 C 290 42, 350 32, 420 26"
            fill="none"
            stroke="#42D6FF"
            strokeWidth="2.5"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />

          <circle cx="235" cy="48" r="4" fill="#7957FF" stroke="#0D1222" strokeWidth="2" />
          <circle cx="420" cy="26" r="4.5" fill="#42D6FF" stroke="#0D1222" strokeWidth="2" />
        </svg>

        <div className="mt-3 pt-3 border-t border-white/[0.06] grid grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-[#69758D] block">Forecasting</span>
            <span className="font-mono font-semibold text-[#F4F5FF]">Multi-Model AI</span>
          </div>
          <div>
            <span className="text-[#69758D] block">Optimization</span>
            <span className="font-mono font-semibold text-[#26D99A]">Dynamic EOQ</span>
          </div>
          <div>
            <span className="text-[#69758D] block">Protection</span>
            <span className="font-mono font-semibold text-[#42D6FF]">ROP Guardrails</span>
          </div>
        </div>
      </div>

      {/* Capability pills */}
      <div className="grid grid-cols-3 gap-3 text-xs text-[#9BA6BD]">
        <div className="flex items-center gap-2">
          <TrendingUp size={14} className="text-[#42D6FF] shrink-0" />
          <span>Seasonal Modeling</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-[#FFB84D] shrink-0" />
          <span>Auto Replenishment</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-[#26D99A] shrink-0" />
          <span>Role-Based Control</span>
        </div>
      </div>
    </div>

    <div className="relative z-10 text-xs text-[#69758D] flex items-center justify-between">
      <span>DemandOpt AI Platform</span>
      <span className="font-mono">v2.0 · Midnight Intelligence</span>
    </div>
  </div>
);

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login({ username, password });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (user, pass) => {
    setUsername(user);
    setPassword(pass);
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#080B16] text-[#F4F5FF] flex midnight-grid">
      <AuthBrandShowcase />

      {/* Right Authentication Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-5 sm:p-10 relative">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7957FF] to-[#5B3FD9] text-white flex items-center justify-center">
              <BrainCircuit size={19} />
            </div>
            <span className="text-lg font-semibold text-[#F4F5FF]">DemandOpt AI</span>
          </div>

          <div className="rounded-[18px] bg-[#131A2B] border border-white/[0.085] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-[#F4F5FF] tracking-tight">
                Sign in to your workspace
              </h2>
              <p className="text-xs sm:text-sm text-[#9BA6BD] mt-1">
                Access demand forecasts, inventory telemetry, and EOQ controls
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-[10px] bg-[#FF647C]/12 border border-[#FF647C]/30 text-[#FF647C] text-xs font-medium"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <InputField
                label="Username or Email"
                name="username"
                icon={User}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin or manager"
                required
              />

              <InputField
                label="Password"
                name="password"
                type="password"
                icon={Lock}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />

              <PrimaryButton
                type="submit"
                loading={loading}
                icon={ArrowRight}
                className="w-full mt-2"
              >
                {loading ? "Authenticating..." : "Sign In"}
              </PrimaryButton>
            </form>

            <div className="mt-5 text-center text-xs text-[#9BA6BD]">
              Need an operator account?{" "}
              <Link
                to="/register"
                className="text-[#9177FF] hover:text-[#42D6FF] font-medium transition-colors"
              >
                Create an account
              </Link>
            </div>

            {/* Quick Demo Credentials */}
            <div className="mt-6 pt-5 border-t border-white/[0.075]">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#69758D] text-center mb-3">
                Demo Credentials
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleQuickLogin("admin", "Password@123")}
                  className="px-3 py-2.5 rounded-[10px] bg-[#0D1222] hover:bg-[#192238] border border-white/[0.075] hover:border-[#7957FF]/40 text-left transition-all cursor-pointer group"
                >
                  <span className="block text-[10px] font-mono uppercase text-[#69758D] group-hover:text-[#9177FF]">
                    Full Access
                  </span>
                  <span className="block text-xs font-semibold text-[#F4F5FF] mt-0.5">
                    Admin Account
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin("manager", "Password@123")}
                  className="px-3 py-2.5 rounded-[10px] bg-[#0D1222] hover:bg-[#192238] border border-white/[0.075] hover:border-[#42D6FF]/40 text-left transition-all cursor-pointer group"
                >
                  <span className="block text-[10px] font-mono uppercase text-[#69758D] group-hover:text-[#42D6FF]">
                    Operations
                  </span>
                  <span className="block text-xs font-semibold text-[#F4F5FF] mt-0.5">
                    Manager Account
                  </span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
