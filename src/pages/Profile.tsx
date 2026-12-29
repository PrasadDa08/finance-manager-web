import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getProfile, updateProfile, updatePassword } from "../api/profile";
import { useToastStore } from "../store/toastStore";
import { useAuthStore } from "../store/authStore";
import { useNavigate } from "react-router-dom";
import { withdrawTerms } from "../api/terms";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
});

const passwordSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    password: z.string().min(6, "New password must be at least 6 characters"),
    password_confirmation: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
  });

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

function Icon({
  name,
  size = 18,
}: {
  name: "user" | "lock" | "mail" | "phone" | "check" | "eye" | "eyeOff";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (name === "user") {
    return (
      <svg {...common}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </svg>
    );
  }

  if (name === "lock") {
    return (
      <svg {...common}>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <path d="M12 14v3" />
      </svg>
    );
  }

  if (name === "mail") {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    );
  }

  if (name === "phone") {
    return (
      <svg {...common}>
        <path d="M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 20 4 14 3 5c0-1 1-2 2-2Z" />
      </svg>
    );
  }

  if (name === "check") {
    return (
      <svg {...common}>
        <path d="m5 12 4 4L19 6" />
      </svg>
    );
  }

  if (name === "eye") {
    return (
      <svg {...common}>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.5 10.5 0 0 1 12 5c6.5 0 10 7 10 7a14 14 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1.2 0 2.3-.2 3.3-.6" />
    </svg>
  );
}

const inputClass =
  "w-full rounded-xl border border-[#CFE3D6] bg-white px-3.5 py-3 text-sm font-medium text-[#18251F] outline-none transition placeholder:text-[#9AA69F] focus:border-[#25856A] focus:ring-2 focus:ring-[#DDF3E8]";

const labelClass = "mb-1.5 block text-sm font-bold text-[#18251F]";

function Profile() {
  const showToast = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [email, setEmail] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const navigate = useNavigate();

  const [withdrawing, setWithdrawing] = useState(false);
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      phone: "",
    },
  });

  const {
    register: registerPass,
    handleSubmit: handlePassSubmit,
    reset: resetPass,
    formState: { errors: passErrors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const res = await getProfile();
        const data = res.data.data;

        setEmail(data.email || "");

        reset({
          name: data.name || "",
          phone: data.phone || "",
        });
      } catch (err: any) {
        showToast(
          err.response?.data?.message || "Failed to load profile",
          "error",
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [reset, showToast]);

  const onSaveProfile = async (data: ProfileForm) => {
    try {
      setSaving(true);

      const res = await updateProfile({
        name: data.name,
        phone: data.phone || null,
      });

      const updated = res.data.data;

      if (user) {
        setUser({
          ...user,
          name: updated.name,
        });
      }

      showToast("Profile updated successfully", "success");
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Failed to update profile",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const onSavePassword = async (data: PasswordForm) => {
    try {
      setSavingPass(true);

      await updatePassword(data);
      resetPass();

      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);

      showToast("Password updated successfully", "success");
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Failed to update password",
        "error",
      );
    } finally {
      setSavingPass(false);
    }
  };

  const onWithdrawConsent = async () => {
    try {
      setWithdrawing(true);

      await withdrawTerms();

      if (user) {
        setUser({
          ...user,
          terms_accepted_at: null,
        });
      }

      showToast("Consent withdrawn successfully", "success");

      navigate("/accept-terms", { replace: true });
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Failed to withdraw consent",
        "error",
      );
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#F2FAF2]">
        <p className="text-sm font-semibold text-[#143D32]">
          Loading profile...
        </p>
      </div>
    );
  }

  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] px-3 py-5 md:px-6 md:py-8">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#143D32] md:text-3xl">
            My Profile
          </h1>

          <p className="mt-1 text-xs font-medium text-[#78857E] md:text-sm">
            Manage your account details and security
          </p>
        </div>

        <div className="space-y-4">
          {/* Account information */}
          <section className="rounded-2xl border border-[#E1EDE4] bg-white p-4 shadow-sm md:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#DDF3E8] text-xl font-extrabold text-[#143D32]">
                {initial}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-base font-extrabold text-[#143D32]">
                  Your Account
                </h2>

                <p className="text-xs text-[#78857E]">Account information</p>
              </div>

              <span className="rounded-full bg-[#DDF3E8] px-3 py-1 text-[10px] font-bold text-[#176B50]">
                Active
              </span>
            </div>

            <div className="mb-4 flex items-center gap-2 border-b border-[#E8F0EA] pb-3">
              <Icon name="user" size={17} />
              <h3 className="text-sm font-extrabold text-[#143D32]">
                Personal Information
              </h3>
            </div>

            <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
              {/* Email */}
              <div>
                <label className={labelClass}>Email Address</label>

                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9AA69F]">
                    <Icon name="mail" size={17} />
                  </span>

                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-[#E1EDE4] bg-[#F5F8F6] py-3 pl-10 pr-3.5 text-sm font-medium text-[#78857E] outline-none"
                  />
                </div>

                <p className="mt-1.5 text-[11px] font-medium text-[#78857E]">
                  Email address cannot be changed.
                </p>
              </div>

              {/* Name */}
              <div>
                <label className={labelClass}>Full Name</label>

                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78857E]">
                    <Icon name="user" size={17} />
                  </span>

                  <input
                    type="text"
                    placeholder="Enter your name"
                    {...register("name")}
                    className={`${inputClass} pl-10`}
                  />
                </div>

                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-[#D92D35]">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className={labelClass}>
                  Phone Number{" "}
                  <span className="font-medium text-[#9AA69F]">(Optional)</span>
                </label>

                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78857E]">
                    <Icon name="phone" size={17} />
                  </span>

                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    {...register("phone")}
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#143D32] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1B5142] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  "Saving..."
                ) : (
                  <>
                    <Icon name="check" size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Password */}
          <section className="rounded-2xl border border-[#E1EDE4] bg-white p-4 shadow-sm md:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E8] text-[#143D32]">
                <Icon name="lock" size={20} />
              </div>

              <div>
                <h2 className="text-base font-extrabold text-[#143D32]">
                  Security
                </h2>

                <p className="text-xs text-[#78857E]">
                  Change your account password
                </p>
              </div>
            </div>

            <form
              onSubmit={handlePassSubmit(onSavePassword)}
              className="space-y-4"
            >
              {/* Current password */}
              <div>
                <label className={labelClass}>Current Password</label>

                <div className="relative">
                  <input
                    type={showCurrent ? "text" : "password"}
                    placeholder="Enter current password"
                    {...registerPass("current_password")}
                    className={`${inputClass} pr-11`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78857E] hover:text-[#143D32]"
                    aria-label="Toggle current password visibility"
                  >
                    <Icon name={showCurrent ? "eyeOff" : "eye"} size={18} />
                  </button>
                </div>

                {passErrors.current_password && (
                  <p className="mt-1 text-xs font-medium text-[#D92D35]">
                    {passErrors.current_password.message}
                  </p>
                )}
              </div>

              {/* New password */}
              <div>
                <label className={labelClass}>New Password</label>

                <div className="relative">
                  <input
                    type={showNew ? "text" : "password"}
                    placeholder="Enter new password"
                    {...registerPass("password")}
                    className={`${inputClass} pr-11`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78857E] hover:text-[#143D32]"
                    aria-label="Toggle new password visibility"
                  >
                    <Icon name={showNew ? "eyeOff" : "eye"} size={18} />
                  </button>
                </div>

                {passErrors.password && (
                  <p className="mt-1 text-xs font-medium text-[#D92D35]">
                    {passErrors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label className={labelClass}>Confirm New Password</label>

                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    placeholder="Confirm new password"
                    {...registerPass("password_confirmation")}
                    className={`${inputClass} pr-11`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78857E] hover:text-[#143D32]"
                    aria-label="Toggle confirm password visibility"
                  >
                    <Icon name={showConfirm ? "eyeOff" : "eye"} size={18} />
                  </button>
                </div>

                {passErrors.password_confirmation && (
                  <p className="mt-1 text-xs font-medium text-[#D92D35]">
                    {passErrors.password_confirmation.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={savingPass}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#143D32] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1B5142] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingPass ? (
                  "Updating..."
                ) : (
                  <>
                    <Icon name="lock" size={16} />
                    Update Password
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Terms and Privacy Consent */}
          <section className="rounded-2xl border border-[#E1EDE4] bg-white p-4 shadow-sm md:p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDECEC] text-[#C03939]">
                <span className="text-lg font-bold">!</span>
              </div>

              <div>
                <h2 className="text-base font-extrabold text-[#143D32]">
                  Terms and Privacy Consent
                </h2>
                <p className="text-xs text-[#78857E]">
                  Manage your consent preferences
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#78857E]">
              You can withdraw your consent to our Terms of Service and Privacy
              Policy at any time. After withdrawing consent, access to Finance
              Manager will be restricted until you accept the terms again.
            </p>

            {!showWithdrawConfirm ? (
              <button
                type="button"
                onClick={() => setShowWithdrawConfirm(true)}
                className="mt-4 rounded-xl border border-[#E8B4B4] px-4 py-2.5 text-sm font-bold text-[#C03939] transition hover:bg-[#FFF5F5]"
              >
                Withdraw Consent
              </button>
            ) : (
              <div className="mt-4 rounded-xl border border-[#F1D1D1] bg-[#FFF8F8] p-4">
                <p className="text-sm font-bold text-[#A52A2A]">
                  Are you sure you want to withdraw your consent?
                </p>

                <p className="mt-1 text-xs leading-relaxed text-[#78857E]">
                  You will lose access to the application until you accept the
                  Terms of Service and Privacy Policy again.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onWithdrawConsent}
                    disabled={withdrawing}
                    className="rounded-xl bg-[#C03939] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#A52A2A] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {withdrawing ? "Processing..." : "Confirm Withdrawal"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowWithdrawConfirm(false)}
                    disabled={withdrawing}
                    className="rounded-xl border border-[#DCE5DE] bg-white px-4 py-2.5 text-sm font-bold text-[#52645A] hover:bg-[#F5F8F6] disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default Profile;
