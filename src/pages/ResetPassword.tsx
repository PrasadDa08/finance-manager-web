
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPassword } from "../api/auth";

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    password_confirmation: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
  });

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

const categories = [
  { name: "Food", color: "#A8E5C5" },
  { name: "Shopping", color: "#E5A94B" },
  { name: "Bills", color: "#6DB6A0" },
  { name: "Travel", color: "#8CA9D9" },
];

function DonutChart({ size = 190 }: { size?: number }) {
  return (
    <div
      className="relative shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background:
          "conic-gradient(#A8E5C5 0deg 105deg, #E5A94B 105deg 190deg, #6DB6A0 190deg 275deg, #8CA9D9 275deg 360deg)",
      }}
    >
      <div className="absolute inset-[24%] flex items-center justify-center rounded-full bg-[#143D32]">
        <span className="text-lg font-extrabold tracking-tight text-white">
          FM
        </span>
      </div>
    </div>
  );
}

function CategoryLegend({ mobile = false }: { mobile?: boolean }) {
  return (
    <div
      className={`flex flex-wrap ${
        mobile
          ? "justify-start gap-x-3 gap-y-1.5"
          : "justify-center gap-x-3 gap-y-2"
      }`}
    >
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
  );
}

function BrandingPanel() {
  return (
    <div className="bg-[#143D32] px-4 py-3 text-white sm:px-6 sm:py-4 lg:flex lg:min-h-[445px] lg:flex-col lg:justify-between lg:px-4 lg:py-4">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-extrabold text-[#143D32]">
            FM
          </div>
          <span className="text-base font-bold tracking-tight">
            Finance Manager
          </span>
        </div>

        <div className="mt-4 lg:mt-7">
          <h1 className="text-[25px] font-extrabold leading-tight tracking-tight sm:text-[30px]">
            Your money,
            <br />
            organized.
          </h1>
          <p className="mt-2 max-w-[330px] text-sm leading-relaxed text-[#DDF3E8]">
            Take control of your finances and make every rupee count.
          </p>
        </div>

        <div className="mt-5 hidden lg:block">
          <div className="flex flex-col items-center">
            <DonutChart size={190} />
            <div className="mt-3">
              <CategoryLegend />
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-[1fr_auto] items-center gap-2 lg:hidden">
          <div>
            <p className="mb-2 text-[11px] font-semibold text-[#DDF3E8]">
              Organize your spending
            </p>
            <CategoryLegend mobile />
          </div>
          <DonutChart size={105} />
        </div>
      </div>

      <p className="mt-5 hidden text-[10px] text-[#DDF3E8] lg:block">
        Simple finance tracking. Better financial habits.
      </p>
    </div>
  );
}

function ResetPassword() {
  const [searchParams] = useSearchParams();

  const email = useMemo(
    () => searchParams.get("email") || "",
    [searchParams]
  );

  const token = useMemo(
    () => searchParams.get("token") || "",
    [searchParams]
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordForm) => {
    if (!email || !token) {
      setError(
        "Invalid reset link. Please request a new password reset link."
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      await resetPassword({
        email,
        token,
        password: data.password,
        password_confirmation: data.password_confirmation,
      });

      // Show success confirmation without navigating anywhere.
      setSuccess(true);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const isInvalidLink = !email || !token;

  return (
    <div className="min-h-[100dvh] bg-[#F2FAF2] p-2 sm:p-4 lg:flex lg:items-center lg:justify-center">
      <div className="mx-auto w-full max-w-[1100px] overflow-hidden rounded-[22px] border border-[#DCEAE0] bg-white shadow-sm lg:grid lg:grid-cols-[1.08fr_1fr]">
        <BrandingPanel />

        <div className="bg-white px-4 py-4 sm:px-6 sm:py-5 lg:flex lg:min-h-[445px] lg:flex-col lg:justify-center lg:px-4 lg:py-5">
          <div className="mx-auto w-full max-w-[390px]">
            {success ? (
              <div className="py-5 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DDF3E8]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-8 w-8 text-[#25856A]"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </div>

                <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#18251F]">
                  Password reset successfully!
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#78857E]">
                  Your password has been updated successfully. Open the
                  Finance Manager application and try logging in with your
                  new password.
                </p>

                <div className="mt-6 rounded-xl border border-[#DCEAE0] bg-[#F2FAF2] p-4 text-left">
                  <p className="text-sm font-semibold text-[#143D32]">
                    You're all set!
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#78857E]">
                    You can now return to the application and sign in using
                    your email address and new password.
                  </p>
                </div>
              </div>
            ) : isInvalidLink ? (
              <div className="py-5 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FCEAEA]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-7 w-7 text-[#D96868]"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v5" />
                    <path d="M12 16h.01" />
                  </svg>
                </div>

                <h2 className="mt-4 text-xl font-extrabold text-[#18251F]">
                  Invalid reset link
                </h2>

                <p className="mt-2 text-sm text-[#78857E]">
                  This password reset link is missing or invalid. Please
                  request a new link.
                </p>

                <Link
                  to="/forgot-password"
                  className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-[#143D32] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1D5545]"
                >
                  Request a New Link
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#18251F]">
                    Reset password
                  </h2>
                  <p className="mt-2 text-sm text-[#78857E]">
                    Create a new password for your account.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[#18251F]">
                      New password
                    </label>

                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter new password"
                        autoComplete="new-password"
                        {...register("password")}
                        className="w-full rounded-xl border border-[#DCEAE0] bg-[#F2FAF2] px-4 py-3 pr-12 text-sm text-[#18251F] outline-none transition placeholder:text-[#9AA69F] focus:border-[#25856A] focus:ring-2 focus:ring-[#25856A]/10"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78857E]"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-5 w-5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 3l18 18" />
                            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                            <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.2-2.4 3.3" />
                            <path d="M6.2 6.2C3.8 7.7 2.7 10 2.5 12c1 2.5 4.5 7 9.5 7 1.2 0 2.3-.3 3.3-.7" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-5 w-5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>

                    {errors.password && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.password.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[#18251F]">
                      Confirm password
                    </label>

                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm new password"
                        autoComplete="new-password"
                        {...register("password_confirmation")}
                        className="w-full rounded-xl border border-[#DCEAE0] bg-[#F2FAF2] px-4 py-3 pr-12 text-sm text-[#18251F] outline-none transition placeholder:text-[#9AA69F] focus:border-[#25856A] focus:ring-2 focus:ring-[#25856A]/10"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword((value) => !value)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78857E]"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-5 w-5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 3l18 18" />
                            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                            <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.2-2.4 3.3" />
                            <path d="M6.2 6.2C3.8 7.7 2.7 10 2.5 12c1 2.5 4.5 7 9.5 7 1.2 0 2.3-.3 3.3-.7" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-5 w-5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>

                    {errors.password_confirmation && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.password_confirmation.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-[#143D32] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1D5545] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Resetting password..." : "Reset Password"}
                  </button>
                </form>

              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
