
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "../api/axios";
import { useAuthStore } from "../store/authStore";
import { isMobileApp } from "../utils/device";
import { saveToken } from "../utils/authStorage";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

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

function Login() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setLoading(true);
      setError(null);

      await api.get("/sanctum/csrf-cookie");
      const res = await api.post("/api/login", data);

      setUser(res.data.user);

      if (res.data.token && isMobileApp()) {
        saveToken(res.data.token);
      }

      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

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

            {/* Desktop donut with labels */}
            <div className="hidden lg:block">
              <DesktopDonut />
            </div>

            {/* Mobile donut and compact legend */}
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
                        className="h-[7px] w-[7px] rounded-full"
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

        {/* Login form */}
        <section className="bg-white px-4 py-5 sm:px-6 lg:flex lg:min-h-[445px] lg:flex-col lg:justify-center lg:px-4 lg:py-5">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-4">
              <h2 className="text-[21px] font-semibold text-[#143D32] sm:text-2xl">
                Welcome back
              </h2>
              <p className="mt-1 text-xs text-[#78857E] sm:text-sm">
                Login to Finance Manager
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-semibold text-[#18251F]"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  {...register("email")}
                  placeholder="you@example.com"
                  className="h-[46px] w-full rounded-xl border border-[#CDE3D5] bg-white px-3 text-sm text-[#18251F] outline-none transition placeholder:text-[#9AA79F] focus:border-[#25856A] focus:ring-2 focus:ring-[#25856A]/10"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-semibold text-[#18251F]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    {...register("password")}
                    placeholder="Your password"
                    className="h-[52px] w-full rounded-xl border border-[#CDE3D5] bg-white px-3 pr-12 text-sm text-[#18251F] outline-none transition placeholder:text-[#9AA79F] focus:border-[#25856A] focus:ring-2 focus:ring-[#25856A]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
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

                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.password.message}
                  </p>
                )}

                <div className="mt-2 text-right">
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-[#25856A] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-[50px] w-full items-center justify-center rounded-xl bg-[#143D32] px-5 text-sm font-bold text-white transition hover:bg-[#1C5745] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Sign In"}
              </button>
            </form>

            <p className="mt-4 text-center text-xs text-[#78857E]">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-bold text-[#25856A] hover:underline"
              >
                Sign up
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

export default Login;
