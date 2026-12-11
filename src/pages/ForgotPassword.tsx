
import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPassword } from "../api/auth";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
});

type FormData = z.infer<typeof schema>;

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

function ForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true);
      setError(null);
      await forgotPassword(data.email);
      setSent(true);
    } catch (err: any) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F2FAF2] p-2 sm:p-4 lg:flex lg:items-center lg:justify-center">
      <div className="mx-auto w-full max-w-[1100px] overflow-hidden rounded-[22px] border border-[#DCEAE0] bg-white lg:grid lg:grid-cols-[1.08fr_1fr]">

        {/* Branding panel */}
        <section className="relative overflow-hidden bg-[#143D32] px-4 py-3 text-white sm:px-6 sm:py-4 lg:flex lg:min-h-[445px] lg:flex-col lg:justify-between lg:px-4 lg:py-4">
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

            {/* Desktop donut */}
            <div className="hidden lg:block">
              <DesktopDonut />
            </div>

            {/* Mobile branding */}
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

        {/* Forgot password form */}
        <section className="bg-white px-4 py-4 sm:px-6 sm:py-5 lg:flex lg:min-h-[445px] lg:flex-col lg:justify-center lg:px-4 lg:py-5">
          <div className="mx-auto w-full max-w-md">
            {!sent ? (
              <>
                <div className="mb-4">
                  <h2 className="text-[21px] font-semibold text-[#143D32] sm:text-2xl">
                    Forgot password?
                  </h2>

                  <p className="mt-1 text-xs text-[#78857E] sm:text-sm">
                    No worries. We'll email you a reset link.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-4"
                >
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

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-[50px] w-full items-center justify-center rounded-xl bg-[#143D32] px-5 text-sm font-bold text-white transition hover:bg-[#1C5745] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Sending..." : "Send reset link"}
                  </button>
                </form>

                <div className="mt-5 border-t border-[#E3EEE7] pt-4 text-center">
                  <Link
                    to="/login"
                    className="text-xs font-semibold text-[#25856A] transition hover:text-[#143D32]"
                  >
                    ← Back to login
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="mb-4">
                  <h2 className="text-[21px] font-semibold text-[#143D32] sm:text-2xl">
                    Check your email
                  </h2>

                  <p className="mt-1 text-xs text-[#78857E] sm:text-sm">
                    Your password reset request has been processed.
                  </p>
                </div>

                <div className="rounded-xl border border-[#CDE3D5] bg-[#F0FAF4] px-4 py-4 text-sm leading-relaxed text-[#25856A]">
                  If that email exists in our system, a reset link has been
                  sent. Check your inbox and spam folder.
                </div>

                <Link
                  to="/login"
                  className="mt-4 flex h-[50px] w-full items-center justify-center rounded-xl bg-[#143D32] px-5 text-sm font-bold text-white transition hover:bg-[#1C5745]"
                >
                  Back to login
                </Link>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default ForgotPassword;
