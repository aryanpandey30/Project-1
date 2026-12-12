import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  ArrowRight,
  UserPlus,
  User,
  Mail,
  Lock,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import InputField from "../../components/common/InputField";
import SelectField from "../../components/common/SelectField";
import { PrimaryButton } from "../../components/ui/Button";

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
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B16] text-[#F4F5FF] flex midnight-grid">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:w-[46%] relative flex-col justify-between p-12 bg-[#0D1222] border-r border-white/[0.075] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-[#7957FF]/12 blur-3xl"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7957FF] to-[#5B3FD9] text-white flex items-center justify-center shadow-[0_6px_20px_rgba(121,87,255,0.4)]">
            <BrainCircuit size={21} />
          </div>
          <div>
            <span className="font-semibold text-base text-[#F4F5FF]">DemandOpt AI</span>
            <p className="text-xs text-[#69758D]">Enterprise Inventory Intelligence</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-5 my-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#42D6FF]/12 border border-[#42D6FF]/25 text-xs font-medium text-[#42D6FF]">
            <Sparkles size={12} />
            Operator Onboarding
          </span>
          <h1 className="text-3xl font-semibold text-[#F4F5FF] tracking-tight leading-snug">
            Deploy intelligent inventory operations for your team.
          </h1>
          <p className="text-sm text-[#9BA6BD] leading-relaxed">
            Provision role-based access for inventory managers or system administrators to manage
            catalog SKUs, track real-time stock, and run ML demand predictions.
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#69758D] font-mono">
          DemandOpt AI · Secure JWT Authentication
        </div>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-5 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="w-full max-w-lg"
        >
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7957FF] to-[#5B3FD9] text-white flex items-center justify-center">
              <BrainCircuit size={19} />
            </div>
            <span className="text-lg font-semibold text-[#F4F5FF]">DemandOpt AI</span>
          </div>

          <div className="rounded-[18px] bg-[#131A2B] border border-white/[0.085] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] p-7 sm:p-8">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="p-2 rounded-lg bg-[#7957FF]/12 text-[#9177FF] border border-[#7957FF]/25">
                <UserPlus size={16} />
              </div>
              <h2 className="text-xl font-semibold text-[#F4F5FF] tracking-tight">
                Create Operator Account
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#9BA6BD] mb-6">
              Register your profile to access DemandOpt AI workflows
            </p>

            {error && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-[10px] bg-[#FF647C]/12 border border-[#FF647C]/30 text-[#FF647C] text-xs font-medium"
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

            <div className="mt-5 text-center text-xs text-[#9BA6BD]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[#9177FF] hover:text-[#42D6FF] font-medium transition-colors"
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
