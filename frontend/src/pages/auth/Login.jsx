import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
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

const BrandMark = () => (
  <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0" aria-hidden="true">
    <rect width="36" height="36" rx="10" fill="var(--bg-overlay)" stroke="var(--border-strong)" strokeWidth="1" />
    <circle cx="18" cy="18" r="10.5" fill="none" stroke="var(--text-muted)" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 2" />
    <path d="M9 24 L15 19 L19.5 21 L27 12" fill="none" stroke="var(--accent-ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="27" cy="12" r="2.5" fill="var(--accent-ink)" />
  </svg>
);

const AuthBrandShowcase = () => (
  <div className="hidden lg:flex lg:w-[50%] relative flex-col justify-between p-8 xl:p-12 bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] overflow-hidden">
    {/* Living slow-moving aurora mesh gradient (GPU transform, reduced-motion safe) */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-28 -left-24 w-[520px] h-[520px] rounded-full bg-[#C6F432]/[0.07] blur-3xl aurora-blob"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-32 right-0 w-[460px] h-[460px] rounded-full bg-[#8B7CFF]/[0.10] blur-3xl aurora-blob"
      style={{ animationDelay: "-6s" }}
    />

    {/* Brand Logo */}
    <div className="relative z-10 flex items-center gap-3">
      <BrandMark />
      <div>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-base text-[var(--text-primary)] tracking-tight">
            DemandOpt
          </span>
          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-[6px] bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)]">
            AI
          </span>
        </div>
        <p className="text-xs text-[var(--text-muted)]">Inventory Observatory</p>
      </div>
    </div>

    {/* Hero Copy + Self-Drawing Trajectory Chart */}
    <div className="relative z-10 max-w-lg space-y-7 my-auto py-8">
      <div className="space-y-3.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs font-medium text-[var(--accent-ink)]">
          <Sparkles size={12} strokeWidth={1.5} />
          Predictive Supply Chain Intelligence
        </span>
        <h1 className="text-4xl xl:text-[42px] font-semibold text-[var(--text-primary)] tracking-[-0.02em] leading-[1.12]">
          Forecast demand with{" "}
          <em className="font-display italic font-normal text-[var(--accent-ink)]">
            precision
          </em>
          . Optimize every unit in stock.
        </h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Unify historical sales velocity, Holt-Winters seasonal modeling, and automated EOQ
          replenishment inside a calm, decisive observatory.
        </p>
      </div>

      {/* Self-drawing loop trajectory artwork */}
      <div className="rounded-[14px] surface-raised p-5">
        <div className="flex items-center justify-between text-xs mb-3">
          <span className="font-mono text-[var(--text-muted)]">
            DEMAND TRAJECTORY · 95% CI
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[var(--accent-ink)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
            ENSEMBLE
          </span>
        </div>

        <svg viewBox="0 0 420 110" className="w-full h-28 overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="authBandObs" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C6F432" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#8B7CFF" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="authHistObs" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B7CFF" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#8B7CFF" stopOpacity="0" />
            </linearGradient>
          </defs>

          <line x1="0" y1="25" x2="420" y2="25" stroke="var(--border-subtle)" strokeDasharray="3 4" />
          <line x1="0" y1="55" x2="420" y2="55" stroke="var(--border-subtle)" strokeDasharray="3 4" />
          <line x1="0" y1="85" x2="420" y2="85" stroke="var(--border-subtle)" strokeDasharray="3 4" />

          <path
            d="M 0 82 C 45 78, 70 60, 115 65 C 155 70, 185 45, 235 48 L 235 105 L 0 105 Z"
            fill="url(#authHistObs)"
          />

          <motion.path
            d="M 235 48 C 290 36, 350 22, 420 12 L 420 44 C 350 48, 290 52, 235 48 Z"
            fill="url(#authBandObs)"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, times: [0, 0.35, 0.85, 1] }}
          />

          <motion.path
            d="M 0 82 C 45 78, 70 60, 115 65 C 155 70, 185 45, 235 48"
            fill="none"
            stroke="#8B7CFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: [0, 1, 1, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, times: [0, 0.4, 0.9, 1], ease: "easeOut" }}
          />

          <line
            x1="235"
            y1="10"
            x2="235"
            y2="100"
            stroke="var(--border-strong)"
            strokeDasharray="4 4"
          />

          <motion.path
            d="M 235 48 C 290 42, 350 32, 420 26"
            fill="none"
            stroke="#C6F432"
            strokeWidth="2.4"
            strokeDasharray="6 5"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.3 }}
            animate={{ pathLength: [0, 0, 1, 1], opacity: [0, 0.3, 1, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, times: [0, 0.35, 0.75, 1], ease: "easeOut" }}
          />

          <circle cx="235" cy="48" r="3.5" fill="#8B7CFF" stroke="var(--bg-sidebar)" strokeWidth="2" />
          <circle cx="420" cy="26" r="4" fill="#C6F432" stroke="var(--bg-sidebar)" strokeWidth="2" />
        </svg>

        <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] grid grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-[var(--text-muted)] block">Forecasting</span>
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              Multi-Model AI
            </span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Optimization</span>
            <span className="font-mono font-semibold text-[var(--status-healthy)]">
              Dynamic EOQ
            </span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Protection</span>
            <span className="font-mono font-semibold text-[var(--accent-ink)]">
              ROP Guardrails
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <TrendingUp size={14} strokeWidth={1.5} className="text-[var(--accent-ink)] shrink-0" />
          <span>Seasonal Modeling</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap size={14} strokeWidth={1.5} className="text-[var(--status-low)] shrink-0" />
          <span>Auto Replenishment</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck size={14} strokeWidth={1.5} className="text-[var(--status-healthy)] shrink-0" />
          <span>Role-Based Control</span>
        </div>
      </div>
    </div>

    <div className="relative z-10 text-xs text-[var(--text-muted)] flex items-center justify-between">
      <span>DemandOpt AI</span>
      <span className="font-mono">Midnight Observatory</span>
    </div>
  </div>
);

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [autofillRole, setAutofillRole] = useState(null);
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
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (user, pass, roleKey) => {
    setUsername(user);
    setPassword(pass);
    setError("");
    setAutofillRole(roleKey);
    setTimeout(() => setAutofillRole(null), 650);
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-base)] text-[var(--text-primary)] flex observatory-grain">
      <AuthBrandShowcase />

      {/* Right Authentication Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-10 lg:p-12 relative">
        <motion.div
          key={shakeKey}
          initial={{ opacity: 0, y: 12 }}
          animate={
            shakeKey > 0
              ? { opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }
              : { opacity: 1, y: 0, x: 0 }
          }
          transition={{ duration: shakeKey > 0 ? 0.36 : 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <BrandMark />
            <span className="text-lg font-semibold text-[var(--text-primary)]">
              DemandOpt AI
            </span>
          </div>

          {/* Card with animated border beam */}
          <div className="relative p-[1px] rounded-[20px] overflow-hidden shadow-[var(--shadow-overlay)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[120%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_280deg,var(--accent)_320deg,var(--secondary)_345deg,transparent_360deg)] opacity-35 border-beam-spin"
            />

            <div className="relative rounded-[19px] bg-[var(--bg-glass)] backdrop-blur-xl border border-[var(--border-subtle)] p-7 sm:p-8">
              <div className="mb-6">
                <p className="micro-label mb-1">Operator Access</p>
                <h2 className="font-display text-3xl text-[var(--text-primary)] tracking-[-0.02em]">
                  Sign in to workspace
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                  Access demand forecasts, stock telemetry, and EOQ controls
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-[10px] bg-rose-400/10 border border-rose-400/30 text-[var(--status-critical)] text-xs font-medium"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <motion.div
                  animate={autofillRole ? { scale: [1, 1.015, 1] } : {}}
                  transition={{ duration: 0.28 }}
                >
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
                </motion.div>

                <PrimaryButton
                  type="submit"
                  loading={loading}
                  icon={ArrowRight}
                  className="w-full mt-2"
                >
                  {loading ? "Authenticating..." : "Sign In"}
                </PrimaryButton>
              </form>

              <div className="mt-5 text-center text-xs text-[var(--text-secondary)]">
                Need an operator account?{" "}
                <Link
                  to="/register"
                  className="text-[var(--accent-ink)] hover:underline font-medium"
                >
                  Create an account
                </Link>
              </div>

              {/* One-Click Demo Credentials */}
              <div className="mt-6 pt-5 border-t border-[var(--border-subtle)]">
                <p className="micro-label text-center mb-3">Demo Credentials</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => handleQuickLogin("admin", "Password@123", "admin")}
                    className={`px-3 py-2.5 rounded-[10px] border text-left transition-all cursor-pointer ${
                      autofillRole === "admin"
                        ? "bg-[var(--accent-soft)] border-[var(--accent-border)]"
                        : "bg-[var(--bg-base)] hover:bg-[var(--bg-overlay)] border-[var(--border-subtle)] hover:border-[var(--accent-border)]"
                    }`}
                  >
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      Full Access
                    </span>
                    <span className="block text-xs font-semibold text-[var(--text-primary)] mt-0.5">
                      Admin Account
                    </span>
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => handleQuickLogin("manager", "Password@123", "manager")}
                    className={`px-3 py-2.5 rounded-[10px] border text-left transition-all cursor-pointer ${
                      autofillRole === "manager"
                        ? "bg-[var(--accent-soft)] border-[var(--accent-border)]"
                        : "bg-[var(--bg-base)] hover:bg-[var(--bg-overlay)] border-[var(--border-subtle)] hover:border-[var(--secondary-border)]"
                    }`}
                  >
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      Operations
                    </span>
                    <span className="block text-xs font-semibold text-[var(--text-primary)] mt-0.5">
                      Manager Account
                    </span>
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
