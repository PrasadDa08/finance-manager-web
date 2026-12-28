import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "../api/axios";
import { useAuthStore } from "../store/authStore";
import { isMobileApp } from "../utils/device";
import { saveToken } from "../utils/authStorage";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const otpSchema = z.object({
  otp: z.string().length(6, "Enter the 6-digit code"),
});

type RegisterFormData = z.infer<typeof registerSchema>;
type OtpFormData = z.infer<typeof otpSchema>;

const categories = [
  { name: "Food", color: "#55C99A", value: 24 },
  { name: "Bills", color: "#F3B84B", value: 22 },
  { name: "Shopping", color: "#6FA8FF", value: 20 },
  { name: "Travel", color: "#D98BDB", value: 16 },
  { name: "Others", color: "#F27D72", value: 18 },
];

function DonutChart({ size = 190 }: { size?: number }) {
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      className="shrink-0"
      aria-hidden="true"
    >
      <circle
        cx="90"
        cy="90"
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.13)"
        strokeWidth="20"
      />

      {categories.map((category) => {
        const segmentLength = (category.value / 100) * circumference;
        const currentOffset = offset;
        offset += segmentLength;

        return (
          <circle
            key={category.name}
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke={category.color}
            strokeWidth="20"
            strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
            strokeDashoffset={-currentOffset}
            strokeLinecap="butt"
            transform="rotate(-90 90 90)"
          />
        );
      })}

      <circle cx="90" cy="90" r="51" fill="white" />

      <text
        x="90"
        y="86"
        textAnchor="middle"
        fill="#143D32"
        fontSize="10"
        fontWeight="800"
      >
        FINANCE
      </text>
      <text
        x="90"
        y="101"
        textAnchor="middle"
        fill="#25856A"
        fontSize="10"
        fontWeight="800"
      >
        MANAGER
      </text>
    </svg>
  );
}

function DesktopDonut() {
  return (
    <div className="mt-7 flex flex-col items-center">
      <DonutChart size={190} />

      <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-2">
        {categories.map((category) => (
          <span
            key={category.name}
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-white"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: category.color }}
            />
            {category.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function Register() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const otpForm = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
  });

  const requestOtp = async (data: RegisterFormData) => {
    try {
      setLoading(true);
      setError(null);
      setInfo(null);

      if (!termsAccepted) {
        setError("Please accept the Terms and Privacy Policy");
        return;
      }

      await api.get("/sanctum/csrf-cookie");
      await api.post("/api/register/request-otp", data);

      setEmail(data.email);
      otpForm.reset({ otp: "" });
      setStep(2);
      setInfo("We sent a 6-digit code to your email. Check inbox/spam.");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (data: OtpFormData) => {
    try {
      setLoading(true);
      setError(null);

      await api.get("/sanctum/csrf-cookie");
      const res = await api.post("/api/register/verify-otp", {
        email,
        otp: data.otp,
        terms_accepted: true,
      });

      setUser(res.data.user);

      if (res.data.token && isMobileApp()) {
        saveToken(res.data.token);
      }

      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-[46px] w-full rounded-xl border border-[#CDE3D5] bg-white px-3 text-sm text-[#18251F] outline-none transition placeholder:text-[#9AA79F] focus:border-[#25856A] focus:ring-2 focus:ring-[#25856A]/10";

  const labelClass = "mb-1.5 block text-sm font-semibold text-[#18251F]";

  const buttonClass =
    "flex h-[50px] w-full items-center justify-center rounded-xl bg-[#143D32] px-5 text-sm font-bold text-white transition hover:bg-[#1C5745] disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className="min-h-screen bg-[#F2FAF2] p-2 sm:p-4 lg:flex lg:items-center lg:justify-center">
      <div className="mx-auto w-full max-w-[1100px] overflow-hidden rounded-[22px] border border-[#DCEAE0] bg-white lg:grid lg:grid-cols-[1.08fr_1fr]">
        {/* Branding panel */}
        <section className="relative overflow-hidden bg-[#143D32] px-4 py-4 text-white sm:px-6 lg:flex lg:min-h-[445px] lg:flex-col lg:justify-between lg:px-4 lg:py-4">
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-white text-sm font-extrabold text-[#143D32]">
                FM
              </span>
              <span className="text-sm font-bold tracking-tight text-white">
                Finance Manager
              </span>
            </Link>

            <div className="mt-4 lg:mt-6">
              <h1 className="text-[22px] font-extrabold leading-tight tracking-tight sm:text-2xl">
                Your money, organized.
              </h1>

              <p className="mt-1 text-[13px] text-[#DDF3E8]">
                A smarter way to manage your everyday finances.
              </p>
            </div>

            {/* Desktop donut and legend */}
            <div className="hidden lg:block">
              <DesktopDonut />
            </div>

            {/* Mobile compact branding */}
            <div className="mt-5 grid grid-cols-[1fr_auto] items-center gap-2 lg:hidden">
              <div>
                <p className="max-w-[205px] text-[12px] leading-relaxed text-[#DDF3E8]">
                  Manage your everyday finances with clarity.
                </p>

                <div className="mt-2 flex flex-wrap gap-x-1.5 gap-y-1">
                  {categories.map((category) => (
                    <span
                      key={category.name}
                      className="inline-flex items-center gap-1 text-[9px] font-semibold text-white"
                    >
                      <span
                        className="h-[7px] w-[7px] shrink-0 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </span>
                  ))}
                </div>
              </div>

              <DonutChart size={105} />
            </div>
          </div>

          <p className="mt-4 hidden text-xs text-[#DDF3E8] lg:block">
            Take control of your financial journey.
          </p>
        </section>

        {/* Registration form */}
        <section className="bg-white px-4 py-5 sm:px-6 lg:flex lg:min-h-[445px] lg:flex-col lg:justify-center lg:px-4 lg:py-5">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-4">
              <h2 className="text-[21px] font-semibold text-[#143D32] sm:text-2xl">
                {step === 1 ? "Create account" : "Verify email"}
              </h2>

              <p className="mt-1 text-xs text-[#78857E] sm:text-sm">
                {step === 1
                  ? "Start tracking your money"
                  : `Enter the code sent to ${email}`}
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            {info && (
              <div className="mb-4 rounded-xl border border-[#CDE3D5] bg-[#F0FAF4] px-3 py-2.5 text-sm text-[#25856A]">
                {info}
              </div>
            )}

            {step === 1 ? (
              <form
                onSubmit={registerForm.handleSubmit(requestOtp)}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Name
                  </label>

                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    {...registerForm.register("name")}
                    className={inputClass}
                    placeholder="Your name"
                  />

                  {registerForm.formState.errors.name && (
                    <p className="mt-1 text-xs text-red-600">
                      {registerForm.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email
                  </label>

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    {...registerForm.register("email")}
                    className={inputClass}
                    placeholder="you@example.com"
                  />

                  {registerForm.formState.errors.email && (
                    <p className="mt-1 text-xs text-red-600">
                      {registerForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className={labelClass}>
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      {...registerForm.register("password")}
                      className={`${inputClass} pr-12`}
                      placeholder="Min 6 characters"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#78857E] hover:text-[#25856A]"
                    >
                      {showPassword ? (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          className="h-[18px] w-[18px]"
                        >
                          <path d="M3 3l18 18" />
                          <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                          <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.1-2.2 3.1M6.2 6.2C3.9 7.6 2.7 9.5 2.5 12c1 2.5 4.5 7 9.5 7 1.2 0 2.3-.3 3.3-.7" />
                        </svg>
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          className="h-[18px] w-[18px]"
                        >
                          <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>

                  {registerForm.formState.errors.password && (
                    <p className="mt-1 text-xs text-red-600">
                      {registerForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#78857E]">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#CDE3D5] text-[#143D32] focus:ring-[#25856A]"
                  />
                  <span>
                    I agree to the{" "}
                    <Link
                      to="/terms"
                      target="_blank"
                      className="font-semibold text-[#25856A] hover:underline"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      to="/privacy"
                      target="_blank"
                      className="font-semibold text-[#25856A] hover:underline"
                    >
                      Privacy Policy
                    </Link>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading || !termsAccepted}
                  className={buttonClass}
                >
                  {loading ? "Sending code..." : "Continue"}
                </button>
              </form>
            ) : (
              <form
                onSubmit={otpForm.handleSubmit(verifyOtp)}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="otp" className={labelClass}>
                    6-digit code
                  </label>

                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    {...otpForm.register("otp")}
                    className={`${inputClass} text-center text-lg tracking-[0.5em]`}
                    placeholder="000000"
                  />

                  {otpForm.formState.errors.otp && (
                    <p className="mt-1 text-xs text-red-600">
                      {otpForm.formState.errors.otp.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={buttonClass}
                >
                  {loading ? "Verifying..." : "Verify & create account"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setError(null);
                    setInfo(null);
                  }}
                  className="h-[46px] w-full rounded-xl border border-[#CDE3D5] text-sm font-semibold text-[#78857E] transition hover:bg-[#F2FAF2]"
                >
                  Back
                </button>
              </form>
            )}

            <p className="mt-4 text-center text-xs text-[#78857E]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-[#25856A] hover:underline"
              >
                Login
              </Link>
            </p>

            <div className="mt-5 border-t border-[#E3EEE7] pt-4 text-center">
              <Link
                to="/"
                className="text-xs text-[#78857E] transition hover:text-[#143D32]"
              >
                ← Back to home
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Register;
