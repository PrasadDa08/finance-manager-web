
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import z from "zod";
import { getBudget, updateBudget } from "../api/budgets";
import { useToastStore } from "../store/toastStore";
import { getAccounts } from "../api/accounts";

const budgetSchema = z
  .object({
    type: z.enum(["overall", "account"]),
    account_id: z.coerce.number().nullable(),
    amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
    month_start: z.string().min(1, "Select a month"),
  })
  .superRefine((data, ctx) => {
    if (
      data.type === "account" &&
      (!data.account_id || data.account_id < 1)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select an account",
        path: ["account_id"],
      });
    }
  });

type BudgetFormData = z.infer<typeof budgetSchema>;

interface Account {
  id: number;
  name: string;
  type: string;
}

interface DropdownOption {
  value: string | number;
  label: string;
}

function currentMonthStart() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");

  return `${y}-${m}-01`;
}

const typeLabel: Record<string, string> = {
  bank: "Bank",
  cash: "Cash",
  credit_card: "Credit Card",
  wallet: "Wallet",
};

const inputClass =
  "w-full rounded-xl border border-[#CFE3D6] bg-white px-3.5 py-3 text-sm font-semibold text-[#18251F] outline-none transition placeholder:font-medium placeholder:text-[#78857E] focus:border-[#25856A] focus:ring-2 focus:ring-[#25856A]/10";

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

interface CustomDropdownProps {
  value: string | number;
  onChange: (value: string | number) => void;
  options: DropdownOption[];
  placeholder: string;
}

function CustomDropdown({
  value,
  onChange,
  options,
  placeholder,
}: CustomDropdownProps) {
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
        onClick={() => setOpen((current) => !current)}
        className={`${inputClass} flex items-center justify-between text-left`}
      >
        <span className={selected ? "text-[#18251F]" : "text-[#78857E]"}>
          {selected?.label || placeholder}
        </span>

        <span
          className={`text-[#143D32] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        >
          <ChevronIcon />
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-56 overflow-y-auto rounded-xl border border-[#DCEAE0] bg-white p-1.5 shadow-xl">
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
                className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-semibold transition ${
                  isSelected
                    ? "bg-[#DDF3E8] text-[#143D32]"
                    : "text-[#18251F] hover:bg-[#F2FAF2]"
                }`}
              >
                <span>{option.label}</span>

                {isSelected && (
                  <span className="text-[#25856A]">
                    <CheckIcon />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EditBudget() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [accounts, setAccounts] = useState<Account[]>([]);

  const navigate = useNavigate();
  const showToast = useToastStore((s) => s.show);
  const { id } = useParams();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<BudgetFormData>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      type: "overall",
      account_id: 0,
      amount: 0,
      month_start: currentMonthStart(),
    },
  });

  const selectedType = watch("type");

  useEffect(() => {
    const load = async () => {
      try {
        setFetching(true);
        setError(null);

        const [budgetRes, accRes] = await Promise.all([
          getBudget(Number(id)),
          getAccounts(),
        ]);

        const budget = budgetRes.data.data;

        setAccounts(accRes.data.data || []);

        reset({
          type: budget.type,
          account_id:
            budget.type === "account" ? Number(budget.account_id) : 0,
          amount: Number(budget.amount),
          month_start: budget.month_start.slice(0, 7),
        });
      } catch (err: any) {
        const message =
          err.response?.data?.message || "Failed to load budget";

        setError(message);
        showToast(message, "error");
      } finally {
        setFetching(false);
      }
    };

    if (id) {
      load();
    } else {
      setFetching(false);
      setError("Invalid budget ID");
    }
  }, [id, reset, showToast]);

  const typeOptions: DropdownOption[] = [
    { value: "overall", label: "Overall Budget" },
    { value: "account", label: "Account-wise Budget" },
  ];

  const accountOptions: DropdownOption[] = accounts.map((account) => ({
    value: account.id,
    label: `${account.name} (${typeLabel[account.type] || account.type})`,
  }));

  const onSubmit = async (data: BudgetFormData) => {
    try {
      setLoading(true);
      setError(null);

      await updateBudget(Number(id), {
        type: data.type,
        account_id: data.type === "account" ? data.account_id : null,
        amount: data.amount,
        month_start:
          data.month_start.length === 7
            ? `${data.month_start}-01`
            : data.month_start,
      });

      showToast("Budget updated successfully", "success");
      navigate("/budgets");
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Failed to update budget";

      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] flex items-center justify-center">
        <p className="text-sm font-semibold text-[#143D32]">
          Loading Budget...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] px-3 py-4 md:px-6 md:py-8">
      <div className="mx-auto max-w-xl">
        <div className="mb-4 md:mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#143D32] md:text-3xl">
            Edit Budget
          </h1>

          <p className="mt-1 text-sm font-medium text-[#78857E]">
            Update your monthly spending limit.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-2xl border border-[#E0EAE2] bg-white p-4 shadow-sm md:p-7"
        >
          <div className="space-y-4 md:space-y-5">
            {/* Budget Type */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Budget Type
              </label>

              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <CustomDropdown
                    value={field.value}
                    onChange={(value) => {
                      field.onChange(value);

                      if (value === "overall") {
                        setValue("account_id", 0, {
                          shouldValidate: true,
                        });
                      }
                    }}
                    options={typeOptions}
                    placeholder="Select budget type"
                  />
                )}
              />

              {errors.type && (
                <p className="mt-1.5 text-xs font-semibold text-[#E53935]">
                  {errors.type.message}
                </p>
              )}
            </div>

            {/* Account - only for account-wise budget */}
            {selectedType === "account" && (
              <div>
                <label className="mb-2 block text-sm font-bold text-[#18251F]">
                  Account
                </label>

                <Controller
                  name="account_id"
                  control={control}
                  render={({ field }) => (
                    <CustomDropdown
                      value={field.value ?? 0}
                      onChange={(value) => field.onChange(Number(value))}
                      options={accountOptions}
                      placeholder="Select account"
                    />
                  )}
                />

                {errors.account_id && (
                  <p className="mt-1.5 text-xs font-semibold text-[#E53935]">
                    {errors.account_id.message}
                  </p>
                )}

                {accounts.length === 0 && (
                  <p className="mt-1.5 text-xs font-medium text-[#78857E]">
                    No accounts found. Please create an account first.
                  </p>
                )}
              </div>
            )}

            {/* Monthly Limit */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Monthly Limit
              </label>

              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#143D32]">
                  ₹
                </span>

                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Enter budget amount"
                  {...register("amount")}
                  className={`${inputClass} pl-8`}
                />
              </div>

              {errors.amount && (
                <p className="mt-1.5 text-xs font-semibold text-[#E53935]">
                  {errors.amount.message}
                </p>
              )}
            </div>

            {/* Month */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Month
              </label>

              <input
                type="month"
                {...register("month_start")}
                className={inputClass}
              />

              {errors.month_start && (
                <p className="mt-1.5 text-xs font-semibold text-[#E53935]">
                  {errors.month_start.message}
                </p>
              )}

              <p className="mt-1.5 text-xs font-medium text-[#78857E]">
                We use the month only.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-semibold text-[#C62828]">
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate("/budgets")}
                disabled={loading}
                className="rounded-xl border border-[#CFE3D6] bg-white px-5 py-3 text-sm font-bold text-[#143D32] transition hover:bg-[#F2FAF2] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-[#143D32] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1C5545] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Updating..." : "Update Budget"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditBudget;
