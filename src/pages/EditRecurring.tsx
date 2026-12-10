
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import {
  getRecurringTemplate,
  updateRecurring,
} from "../api/recurring";
import { getAccounts } from "../api/accounts";
import { getCategories } from "../api/categories";
import { useToastStore } from "../store/toastStore";

const schema = z.object({
  type: z.enum(["income", "expense"]),
  account_id: z.coerce.number().min(1, "Select account"),
  category_id: z.coerce.number().min(1, "Select category"),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  note: z.string().optional(),
  day_of_month: z.coerce.number().min(1).max(28),
  start_month: z.string().min(1, "Select start month"),
  end_month: z.string().optional(),
  is_active: z.boolean(),
});

type FormData = z.infer<typeof schema>;

type Account = {
  id: number;
  name: string;
  type: string;
};

type Category = {
  id: number;
  name: string;
  type: "income" | "expense";
};

type DropdownOption = {
  value: string | number;
  label: string;
  description?: string;
};

const typeLabel: Record<string, string> = {
  bank: "Bank",
  cash: "Cash",
  credit_card: "Credit Card",
  wallet: "Wallet",
};

function toMonthInput(value?: string | null) {
  if (!value) return "";
  return String(value).slice(0, 7);
}

function Icon({
  name,
  size = 18,
}: {
  name: "chevron" | "check" | "calendar" | "info" | "close";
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

  if (name === "calendar") {
    return (
      <svg {...common}>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4M8 2v4M3 9h18" />
      </svg>
    );
  }

  if (name === "close") {
    return (
      <svg {...common}>
        <path d="m18 6-12 12M6 6l12 12" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  );
}

function CustomDropdown({
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
}: {
  value: string | number;
  onChange: (value: string | number) => void;
  options: DropdownOption[];
  placeholder: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selected = options.find(
    (option) => String(option.value) === String(value)
  );

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((previous) => !previous)}
        className={`flex w-full items-center justify-between rounded-xl border border-[#CFE3D6] bg-white px-3.5 py-3 text-left text-sm font-semibold text-[#18251F] transition focus:border-[#25856A] focus:outline-none focus:ring-2 focus:ring-[#DDF3E8] ${
          disabled ? "cursor-not-allowed bg-[#F2FAF2] opacity-60" : ""
        }`}
      >
        <span className={selected ? "text-[#18251F]" : "text-[#78857E]"}>
          {selected?.label || placeholder}
        </span>

        <span className="text-[#143D32]">
          <Icon name="chevron" size={18} />
        </span>
      </button>

      {open && !disabled && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-60 overflow-y-auto rounded-xl border border-[#DCEAE0] bg-white p-1.5 shadow-xl">
          {options.map((option) => {
            const isSelected =
              String(option.value) === String(value);

            return (
              <button
                key={String(option.value)}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition ${
                  isSelected
                    ? "bg-[#DDF3E8] text-[#143D32]"
                    : "text-[#18251F] hover:bg-[#F2FAF2]"
                }`}
              >
                <span>
                  <span className="block text-sm font-semibold">
                    {option.label}
                  </span>

                  {option.description && (
                    <span className="mt-0.5 block text-xs text-[#78857E]">
                      {option.description}
                    </span>
                  )}
                </span>

                {isSelected && (
                  <span className="text-[#25856A]">
                    <Icon name="check" size={17} />
                  </span>
                )}
              </button>
            );
          })}

          {options.length === 0 && (
            <p className="px-3 py-3 text-sm text-[#78857E]">
              No options available
            </p>
          )}
        </div>
      )}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-[#CFE3D6] bg-white px-3.5 py-3 text-sm font-medium text-[#18251F] outline-none transition placeholder:text-[#9AA69F] focus:border-[#25856A] focus:ring-2 focus:ring-[#DDF3E8]";

const labelClass =
  "mb-1.5 block text-sm font-bold text-[#18251F]";

function EditRecurring() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToastStore((s) => s.show);

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "expense",
      account_id: 0,
      category_id: 0,
      amount: 0,
      note: "",
      day_of_month: 1,
      start_month: "",
      end_month: "",
      is_active: true,
    },
  });

  const selectedType = watch("type");

  useEffect(() => {
    async function loadData() {
      try {
        setFetching(true);
        setError(null);

        const [templateRes, accountRes, categoryRes] =
          await Promise.all([
            getRecurringTemplate(Number(id)),
            getAccounts(),
            getCategories(),
          ]);

        const template = templateRes.data.data;

        setAccounts(accountRes.data.data || []);
        setCategories(categoryRes.data.data || []);

        reset({
          type: template.type,
          account_id: template.account_id,
          category_id: template.category_id,
          amount: Number(template.amount),
          note: template.note || "",
          day_of_month: template.day_of_month,
          start_month: toMonthInput(template.start_month),
          end_month: toMonthInput(template.end_month),
          is_active: !!template.is_active,
        });
      } catch (err: any) {
        const message =
          err.response?.data?.message ||
          "Failed to load payment schedule.";

        setError(message);
        showToast(message, "error");
      } finally {
        setFetching(false);
      }
    }

    if (id) loadData();
  }, [id, reset, showToast]);

  useEffect(() => {
    setValue("category_id", 0);
  }, [selectedType, setValue]);

  const filteredCategories = categories.filter(
    (category) => category.type === selectedType
  );

  const accountOptions: DropdownOption[] = accounts.map((account) => ({
    value: account.id,
    label: account.name,
    description: typeLabel[account.type] || account.type,
  }));

  const categoryOptions: DropdownOption[] = filteredCategories.map(
    (category) => ({
      value: category.id,
      label: category.name,
    })
  );

  const typeOptions: DropdownOption[] = [
    { value: "expense", label: "Expense" },
    { value: "income", label: "Income" },
  ];

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true);
      setError(null);

      await updateRecurring(Number(id), {
        type: data.type,
        account_id: data.account_id,
        category_id: data.category_id,
        amount: data.amount,
        note: data.note || null,
        day_of_month: data.day_of_month,
        start_month: `${data.start_month}-01`,
        end_month: data.end_month
          ? `${data.end_month}-01`
          : null,
        is_active: data.is_active,
      });

      showToast("Payment schedule updated successfully", "success");
      navigate("/recurrings");
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        "Failed to update payment schedule.";

      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F2FAF2]">
        <div className="text-sm font-semibold text-[#143D32]">
          Loading payment schedule...
        </div>
      </div>
    );
  }

  if (error && !accounts.length && !categories.length) {
    return (
      <div className="min-h-[60vh] bg-[#F2FAF2] p-4">
        <div className="mx-auto max-w-xl rounded-2xl border border-[#F2CCCC] bg-white p-5 text-sm font-medium text-[#D96868]">
          {error}
          <button
            type="button"
            onClick={() => navigate("/recurrings")}
            className="mt-4 block font-bold text-[#143D32] underline"
          >
            Back to Monthly Payments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2FAF2] px-3 py-5 md:px-6 md:py-8">
      <div className="mx-auto max-w-xl">
        <div className="mb-5">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#143D32] md:text-3xl">
            Edit Payment Schedule
          </h1>

          <p className="mt-1 text-sm font-medium text-[#78857E]">
            Update your monthly payment or income schedule.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl border border-[#E1EDE4] bg-white p-4 shadow-sm md:space-y-5 md:p-7"
        >
          {/* Type */}
          <div>
            <label className={labelClass}>Payment Type</label>

            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <CustomDropdown
                  value={field.value}
                  onChange={(value) =>
                    field.onChange(value as "income" | "expense")
                  }
                  options={typeOptions}
                  placeholder="Select type"
                />
              )}
            />

            {errors.type && (
              <p className="mt-1 text-xs font-medium text-[#D96868]">
                {errors.type.message}
              </p>
            )}
          </div>

          {/* Account */}
          <div>
            <label className={labelClass}>Account</label>

            <Controller
              name="account_id"
              control={control}
              render={({ field }) => (
                <CustomDropdown
                  value={field.value}
                  onChange={field.onChange}
                  options={accountOptions}
                  placeholder="Select account"
                />
              )}
            />

            {errors.account_id && (
              <p className="mt-1 text-xs font-medium text-[#D96868]">
                {errors.account_id.message}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className={labelClass}>Category</label>

            <Controller
              name="category_id"
              control={control}
              render={({ field }) => (
                <CustomDropdown
                  value={field.value}
                  onChange={field.onChange}
                  options={categoryOptions}
                  placeholder="Select category"
                  disabled={categoryOptions.length === 0}
                />
              )}
            />

            {errors.category_id && (
              <p className="mt-1 text-xs font-medium text-[#D96868]">
                {errors.category_id.message}
              </p>
            )}

            {categoryOptions.length === 0 && (
              <p className="mt-1 text-xs text-[#78857E]">
                No categories available for this payment type.
              </p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className={labelClass}>Amount</label>

            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#143D32]">
                ₹
              </span>

              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                {...register("amount")}
                className={`${inputClass} pl-8`}
              />
            </div>

            {errors.amount && (
              <p className="mt-1 text-xs font-medium text-[#D96868]">
                {errors.amount.message}
              </p>
            )}
          </div>

          {/* Day of month */}
          <div>
            <label className={labelClass}>Payment Day</label>

            <input
              type="number"
              min="1"
              max="28"
              {...register("day_of_month")}
              className={inputClass}
            />

            <p className="mt-1.5 text-xs font-medium text-[#78857E]">
              Choose a day between 1 and 28 for each month.
            </p>

            {errors.day_of_month && (
              <p className="mt-1 text-xs font-medium text-[#D96868]">
                Enter a day between 1 and 28.
              </p>
            )}
          </div>

          {/* Start month */}
          <div>
            <label className={labelClass}>Starts From</label>

            <div className="relative">
              <input
                type="month"
                {...register("start_month")}
                className={`${inputClass} pr-10`}
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#25856A]">
                <Icon name="calendar" size={18} />
              </span>
            </div>

            {errors.start_month && (
              <p className="mt-1 text-xs font-medium text-[#D96868]">
                {errors.start_month.message}
              </p>
            )}
          </div>

          {/* End month */}
          <div>
            <label className={labelClass}>
              Ends On{" "}
              <span className="font-medium text-[#9AA69F]">
                (Optional)
              </span>
            </label>

            <div className="relative">
              <input
                type="month"
                {...register("end_month")}
                className={`${inputClass} pr-10`}
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#25856A]">
                <Icon name="calendar" size={18} />
              </span>
            </div>
          </div>

          {/* Note */}
          <div>
            <label className={labelClass}>
              Note{" "}
              <span className="font-medium text-[#9AA69F]">
                (Optional)
              </span>
            </label>

            <textarea
              rows={3}
              placeholder="Add a note about this schedule..."
              {...register("note")}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Active checkbox */}
          <div className="rounded-xl border border-[#DCEAE0] bg-[#F8FCF9] p-3.5">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                {...register("is_active")}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#25856A]"
              />

              <span>
                <span className="block text-sm font-bold text-[#18251F]">
                  Active Schedule
                </span>

                <span className="mt-0.5 block text-xs leading-relaxed text-[#78857E]">
                  Turn this off to stop future scheduled payments from
                  appearing in your monthly due list.
                </span>
              </span>
            </label>
          </div>

          {error && (
            <div className="rounded-xl border border-[#F2CCCC] bg-[#FFF5F5] px-3.5 py-3 text-sm font-medium text-[#D96868]">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate("/recurrings")}
              disabled={loading}
              className="w-full rounded-xl border border-[#CFE3D6] bg-white px-5 py-3 text-sm font-bold text-[#143D32] transition hover:bg-[#F2FAF2] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-1"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#143D32] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1B5142] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-1"
            >
              {loading ? "Saving..." : "Update Schedule"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditRecurring;
