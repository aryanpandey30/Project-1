import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, UserPlus, User, Mail, Lock, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import InputField from "../../components/common/InputField";
import SelectField from "../../components/common/SelectField";
import { PrimaryButton } from "../../components/ui/Button";

const BrandMark = () => (
  <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0" aria-hidden="true">
    <rect width="36" height="36" rx="10" fill="var(--bg-overlay)" stroke="var(--border-strong)" strokeWidth="1" />
    <path d="M9 24 L15 19 L19.5 21 L27 12" fill="none" stroke="var(--accent-ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="27" cy="12" r="2.5" fill="var(--accent-ink)" />
  </svg>
);

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    password: "",
    roleName: "ROLE_INVENTORY_MANAGER",
  });
  const [error, setError] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      setShakeKey((k) => k + 1);
      return;
    }

    setLoading(true);
    try {
      await register(formData);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.username ||
          err.response?.data?.errors?.email ||
          "Registration failed. Please check your information."
      );
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-base)] text-[var(--text-primary)] flex observatory-grain">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:w-[48%] relative flex-col justify-between p-8 xl:p-12 bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-[#C6F432]/[0.06] blur-3xl aurora-blob"
        />

        <div className="relative z-10 flex items-center gap-3">
          <BrandMark />
          <div>
            <span className="font-semibold text-base text-[var(--text-primary)]">
              DemandOpt AI
            </span>
            <p className="text-xs text-[var(--text-muted)]">Inventory Observatory</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-5 my-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs font-medium text-[var(--accent-ink)]">
            <Sparkles size={12} strokeWidth={1.5} />
            Operator Onboarding
          </span>
          <h1 className="text-3xl xl:text-[38px] font-semibold text-[var(--text-primary)] tracking-[-0.02em] leading-[1.15]">
            Deploy intelligent inventory operations with{" "}
            <em className="font-display italic font-normal text-[var(--accent-ink)]">
              clarity
            </em>
            .
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Provision role-based access for inventory managers or administrators to manage catalog
            SKUs, monitor stock health, and execute ML demand predictions.
          </p>
        </div>

        <div className="relative z-10 text-xs text-[var(--text-muted)] font-mono">
          DemandOpt AI · Secure JWT Authentication
        </div>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-5 sm:p-10">
        <motion.div
          key={shakeKey}
          initial={{ opacity: 0, y: 12 }}
          animate={
            shakeKey > 0
              ? { opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }
              : { opacity: 1, y: 0, x: 0 }
          }
          transition={{ duration: shakeKey > 0 ? 0.36 : 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-lg"
        >
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-6">
            <BrandMark />
            <span className="text-lg font-semibold text-[var(--text-primary)]">
              DemandOpt AI
            </span>
          </div>

          <div className="rounded-[20px] bg-[var(--bg-glass)] backdrop-blur-xl border border-[var(--border-strong)] shadow-[var(--shadow-overlay)] p-7 sm:p-8">
            <div className="flex items-center gap-2.5 mb-1">
              <UserPlus size={16} strokeWidth={1.5} className="text-[var(--accent-ink)]" />
              <h2 className="font-display text-3xl text-[var(--text-primary)] tracking-[-0.02em]">
                Create Operator Account
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mb-6">
              Register your profile to access DemandOpt AI workflows
            </p>

            {error && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-[10px] bg-rose-400/10 border border-rose-400/30 text-[var(--status-critical)] text-xs font-medium"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField
                  label="First Name"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="e.g. John"
                  required
                />
                <InputField
                  label="Last Name"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="e.g. Doe"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField
                  label="Username"
                  name="username"
                  icon={User}
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="e.g. johndoe"
                  required
                />
                <InputField
                  label="Email Address"
                  name="email"
                  type="email"
                  icon={Mail}
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. john@company.com"
                  required
                />
              </div>

              <InputField
                label="Password"
                name="password"
                type="password"
                icon={Lock}
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                required
              />

              <SelectField
                label="System Role"
                name="roleName"
                value={formData.roleName}
                onChange={handleChange}
                options={[
                  {
                    value: "ROLE_INVENTORY_MANAGER",
                    label: "Inventory Manager (Stock, Sales & Reorders)",
                  },
                  {
                    value: "ROLE_ADMIN",
                    label: "Administrator (Full System & Catalog Access)",
                  },
                ]}
                required
              />

              <PrimaryButton
                type="submit"
                loading={loading}
                icon={ArrowRight}
                className="w-full mt-2"
              >
                {loading ? "Creating Account..." : "Create Account & Sign In"}
              </PrimaryButton>
            </form>

            <div className="mt-5 text-center text-xs text-[var(--text-secondary)]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[var(--accent-ink)] hover:underline font-medium"
              >
                Sign In here
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
