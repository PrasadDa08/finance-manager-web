
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import { getAccount, updateAccount } from "../api/accounts";
import { useToastStore } from "../store/toastStore";

const accountSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  type: z.enum(["bank", "cash", "credit_card", "wallet"]),
  opening_balance: z.number().min(0, "Balance cannot be negative"),
  currency: z.string().min(1, "Currency is required"),
  is_active: z.boolean(),
});

type AccountFormData = z.infer<typeof accountSchema>;

const fieldHelp: Record<string, { title: string; body: string }> = {
  name: {
    title: "Account name",
    body: "A name you’ll recognize easily, e.g. HDFC Salary, Home Cash, Paytm Wallet.",
  },
  type: {
    title: "Account type",
    body: "Where this money lives: Bank, Cash, Credit Card, or Wallet.",
  },
  opening_balance: {
    title: "Opening balance",
    body: "Starting balance for this account. Changing this does not auto-fix past transactions.",
  },
  currency: {
    title: "Currency",
    body: "Currency code for this account. For India, use INR.",
  },
  is_active: {
    title: "Active account",
    body: "Keep this on if you still use the account. Turn off for old/unused accounts.",
  },
};

const accountTypes = [
  { value: "bank", label: "Bank" },
  { value: "cash", label: "Cash" },
  { value: "credit_card", label: "Credit Card" },
  { value: "wallet", label: "Wallet" },
];

function Icon({
  name,
  size = 16,
}: {
  name: "info" | "chevron" | "check" | "close";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true as const,
  };

  if (name === "info") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
    );
  }

  if (name === "chevron") {
    return (
      <svg {...common}>
        <path d="m6 9 6 6 6-6" />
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

  return (
    <svg {...common}>
      <path d="m18 6-12 12M6 6l12 12" />
    </svg>
  );
}

function LabelWithInfo({
  label,
  onInfo,
}: {
  label: string;
  onInfo: () => void;
}) {
  return (
    <div className="mb-1.5 flex items-center gap-1.5">
      <label className="text-sm font-semibold text-[#18251F]">
        {label}
      </label>

      <button
        type="button"
        onClick={onInfo}
        aria-label={`Information about ${label}`}
        className="flex h-5 w-5 items-center justify-center rounded-full text-[#25856A] transition hover:bg-[#E2F3E9]"
      >
        <Icon name="info" size={14} />
      </button>
    </div>
  );
}

function EditAccount() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToastStore((s) => s.show);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [infoKey, setInfoKey] = useState<string | null>(null);
  const [typeOpen, setTypeOpen] = useState(false);

  const typeDropdownRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: "",
      type: "bank",
      opening_balance: 0,
      currency: "INR",
      is_active: true,
    },
  });

  const selectedType = watch("type");
  const isActive = watch("is_active");

  const selectedTypeLabel =
    accountTypes.find((item) => item.value === selectedType)?.label || "Bank";

  // Fetch existing account details
  useEffect(() => {
    const fetchAccount = async () => {
      try {
        setFetching(true);
        setError(null);

        const response = await getAccount(Number(id));
        const account = response.data.data;

        reset({
          name: account.name,
          type: account.type,
          opening_balance: Number(account.opening_balance),
          currency: account.currency || "INR",
          is_active: account.is_active,
        });
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to load account",
        );
      } finally {
        setFetching(false);
      }
    };

    fetchAccount();
  }, [id, reset]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        typeDropdownRef.current &&
        !typeDropdownRef.current.contains(event.target as Node)
      ) {
        setTypeOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const onSubmit = async (data: AccountFormData) => {
    try {
      setLoading(true);
      setError(null);

      await updateAccount(Number(id), data);

      showToast("Account updated", "success");
      navigate("/accounts");
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Failed to update account";

      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#DCE9DF] bg-white px-3.5 py-3 text-sm font-medium text-[#18251F] outline-none transition placeholder:text-[#9AA69F] focus:border-[#25856A] focus:ring-2 focus:ring-[#25856A]/15";

  if (fetching) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#F2FAF2]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#DCE9DF] border-t-[#25856A]" />
          <p className="text-sm font-medium text-[#78857E]">
            Loading account...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-7rem)] items-center justify-center bg-[#F2FAF2] p-4 md:p-6">

      {/* Form Card */}
      <div className="w-full max-w-xl rounded-2xl border border-[#DCE9DF] bg-white p-5 shadow-sm md:p-7">

        {/* Heading */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#143D32] md:text-3xl">
            Edit Account
          </h1>

          <p className="mt-1 text-sm text-[#78857E]">
            Update account details
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          {/* Account Name */}
          <div>
            <LabelWithInfo
              label="Account Name"
              onInfo={() => setInfoKey("name")}
            />

            <input
              type="text"
              {...register("name")}
              placeholder="Account name"
              className={inputClass}
            />

            {errors.name && (
              <p className="mt-1.5 text-xs font-medium text-[#D96868]">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Account Type */}
          <div>
            <LabelWithInfo
              label="Account Type"
              onInfo={() => setInfoKey("type")}
            />

            <div className="relative" ref={typeDropdownRef}>
              <button
                type="button"
                onClick={() => setTypeOpen((prev) => !prev)}
                aria-expanded={typeOpen}
                aria-haspopup="listbox"
                className={`${inputClass} flex items-center justify-between text-left`}
              >
                <span>{selectedTypeLabel}</span>

                <span
                  className={`text-[#143D32] transition-transform ${
                    typeOpen ? "rotate-180" : ""
                  }`}
                >
                  <Icon name="chevron" size={18} />
                </span>
              </button>

              {typeOpen && (
                <div
                  role="listbox"
                  aria-label="Account type"
                  className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-[#DCE9DF] bg-white p-1.5 shadow-xl"
                >
                  {accountTypes.map((item) => {
                    const selected = selectedType === item.value;

                    return (
                      <button
                        key={item.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setValue(
                            "type",
                            item.value as AccountFormData["type"],
                            { shouldValidate: true },
                          );
                          setTypeOpen(false);
                        }}
                        className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-sm font-medium transition ${
                          selected
                            ? "bg-[#E2F3E9] text-[#143D32]"
                            : "text-[#18251F] hover:bg-[#F2FAF2]"
                        }`}
                      >
                        {item.label}

                        {selected && (
                          <span className="text-[#25856A]">
                            <Icon name="check" size={17} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Opening Balance */}
          <div>
            <LabelWithInfo
              label="Opening Balance"
              onInfo={() => setInfoKey("opening_balance")}
            />

            <input
              type="number"
              step="0.01"
              min="0"
              {...register("opening_balance", {
                valueAsNumber: true,
              })}
              placeholder="0.00"
              className={inputClass}
            />

            {errors.opening_balance && (
              <p className="mt-1.5 text-xs font-medium text-[#D96868]">
                {errors.opening_balance.message}
              </p>
            )}
          </div>

          {/* Currency */}
          <div>
            <LabelWithInfo
              label="Currency"
              onInfo={() => setInfoKey("currency")}
            />

            <input
              type="text"
              {...register("currency")}
              placeholder="INR"
              className={inputClass}
            />

            {errors.currency && (
              <p className="mt-1.5 text-xs font-medium text-[#D96868]">
                {errors.currency.message}
              </p>
            )}
          </div>

          {/* Active Account Checkbox */}
          <div className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-3.5">
            <div className="flex items-center gap-2.5">

              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  {...register("is_active")}
                  className="h-5 w-5 cursor-pointer accent-[#25856A]"
                />

                <span className="text-sm font-semibold text-[#18251F]">
                  Active account
                </span>
              </label>

              <button
                type="button"
                onClick={() => setInfoKey("is_active")}
                aria-label="Information about active account"
                className="flex h-5 w-5 items-center justify-center rounded-full text-[#25856A] transition hover:bg-[#E2F3E9]"
              >
                <Icon name="info" size={14} />
              </button>
            </div>

            <p className="ml-[30px] mt-1 text-xs text-[#78857E]">
              {isActive
                ? "This account is currently active."
                : "This account will be marked as inactive."}
            </p>
          </div>

          {/* Update Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#143D32] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#205443] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update Account"}
          </button>

          {/* Cancel Button */}
          <button
            type="button"
            onClick={() => navigate("/accounts")}
            className="w-full rounded-xl border border-[#DCE9DF] bg-white py-3 text-sm font-semibold text-[#143D32] transition hover:bg-[#F2FAF2]"
          >
            Cancel
          </button>
        </form>
      </div>

      {/* Info Modal */}
      {infoKey && fieldHelp[infoKey] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#DCE9DF] bg-white p-5 shadow-xl">

            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#143D32]">
                {fieldHelp[infoKey].title}
              </h2>

              <button
                type="button"
                onClick={() => setInfoKey(null)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#78857E] transition hover:bg-[#F2FAF2] hover:text-[#143D32]"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <p className="mb-5 text-sm leading-relaxed text-[#596A60]">
              {fieldHelp[infoKey].body}
            </p>

            <button
              type="button"
              onClick={() => setInfoKey(null)}
              className="w-full rounded-xl bg-[#143D32] py-2.5 text-sm font-semibold text-white transition hover:bg-[#205443]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default EditAccount;
