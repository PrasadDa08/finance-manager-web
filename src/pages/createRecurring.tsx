
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import z from "zod";
import { createRecurring } from "../api/recurring";
import { getAccounts } from "../api/accounts";
import { getCategories } from "../api/categories";
import { useToastStore } from "../store/toastStore";

const recurringSchema = z.object({
  account_id: z.coerce.number().min(1, "Select account"),
  category_id: z.coerce.number().min(1, "Select category"),
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  note: z.string().optional(),
  day_of_month: z.coerce.number().min(1).max(28),
  start_month: z.string().min(1, "Select start month"),
  end_month: z.string().optional(),
});

type RecurringFormData = z.infer<typeof recurringSchema>;

interface Account {
  id: number;
  name: string;
  type: string;
}

interface Category {
  id: number;
  name: string;
  type: string;
}

interface DropdownOption {
  value: string | number;
  label: string;
}

function currentMonth() {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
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

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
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
          {options.length === 0 ? (
            <p className="px-3 py-3 text-sm font-medium text-[#78857E]">
              No options available
            </p>
          ) : (
            options.map((option) => {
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
            })
          )}
        </div>
      )}
    </div>
  );
}

function CreateRecurring() {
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
    formState: { errors },
  } = useForm<RecurringFormData>({
    resolver: zodResolver(recurringSchema),
    defaultValues: {
      type: "expense",
      account_id: 0,
      category_id: 0,
      amount: 0,
      note: "",
      day_of_month: 1,
      start_month: currentMonth(),
      end_month: "",
    },
  });

  const selectedType = watch("type");

  useEffect(() => {
    const load = async () => {
      try {
        setFetching(true);

        const [accRes, catRes] = await Promise.all([
          getAccounts(),
          getCategories(),
        ]);

        setAccounts(accRes.data.data || []);
        setCategories(catRes.data.data || []);
      } catch (err: any) {
        const message =
          err.response?.data?.message ||
          "Failed to load accounts or categories";

        setError(message);
        showToast(message, "error");
      } finally {
        setFetching(false);
      }
    };

    load();
  }, [showToast]);

  useEffect(() => {
    setValue("category_id", 0);
  }, [selectedType, setValue]);

  const filteredCategories = categories.filter(
    (category) => category.type === selectedType
  );

  const accountOptions: DropdownOption[] = accounts.map((account) => ({
    value: account.id,
    label: `${account.name} (${typeLabel[account.type] || account.type})`,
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

  const onSubmit = async (data: RecurringFormData) => {
    try {
      setLoading(true);
      setError(null);

      await createRecurring({
        account_id: data.account_id,
        category_id: data.category_id,
        type: data.type,
        amount: data.amount,
        note: data.note || null,
        day_of_month: data.day_of_month,
        start_month: `${data.start_month}-01`,
        end_month: data.end_month ? `${data.end_month}-01` : null,
        is_active: true,
      });

      showToast("Payment schedule created successfully", "success");
      navigate("/recurrings");
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Failed to create payment schedule";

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
          Loading accounts and categories...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] px-3 py-4 md:px-6 md:py-8">
      <div className="mx-auto max-w-xl">
        {/* Header */}
        <div className="mb-4 md:mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#143D32] md:text-3xl">
            Create Payment Schedule
          </h1>

          <p className="mt-1 text-sm font-medium text-[#78857E]">
            Set up a payment or income that repeats every month.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-2xl border border-[#E0EAE2] bg-white p-4 shadow-sm md:p-7"
        >
          <div className="space-y-4 md:space-y-5">
            {/* Type */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Type
              </label>

              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <CustomDropdown
                    value={field.value}
                    onChange={field.onChange}
                    options={typeOptions}
                    placeholder="Select type"
                  />
                )}
              />

              {errors.type && (
                <p className="mt-1.5 text-xs font-semibold text-[#E53935]">
                  {errors.type.message}
                </p>
              )}
            </div>

            {/* Account */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Account
              </label>

              <Controller
                name="account_id"
                control={control}
                render={({ field }) => (
                  <CustomDropdown
                    value={field.value}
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

            {/* Category */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Category
              </label>

              <Controller
                name="category_id"
                control={control}
                render={({ field }) => (
                  <CustomDropdown
                    value={field.value}
                    onChange={(value) => field.onChange(Number(value))}
                    options={categoryOptions}
                    placeholder="Select category"
                  />
                )}
              />

              {errors.category_id && (
                <p className="mt-1.5 text-xs font-semibold text-[#E53935]">
                  {errors.category_id.message}
                </p>
              )}

              {filteredCategories.length === 0 && (
                <p className="mt-1.5 text-xs font-medium text-[#78857E]">
                  No categories available for this type.
                </p>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Amount
              </label>

              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#143D32]">
                  ₹
                </span>

                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Enter amount"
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

            {/* Day of month */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Payment day
              </label>

              <input
                type="number"
                min={1}
                max={28}
                placeholder="Enter day (1–28)"
                {...register("day_of_month")}
                className={inputClass}
              />

              {errors.day_of_month && (
                <p className="mt-1.5 text-xs font-semibold text-[#E53935]">
                  Choose a day between 1 and 28.
                </p>
              )}

              <p className="mt-1.5 text-xs font-medium text-[#78857E]">
                Choose a day between 1 and 28.
              </p>
            </div>

            {/* Start month */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Starts from
              </label>

              <div className="relative">
                <input
                  type="month"
                  {...register("start_month")}
                  className={inputClass}
                />
              </div>

              {errors.start_month && (
                <p className="mt-1.5 text-xs font-semibold text-[#E53935]">
                  {errors.start_month.message}
                </p>
              )}
            </div>

            {/* End month */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Ends (optional)
              </label>

              <input
                type="month"
                {...register("end_month")}
                className={inputClass}
              />

              <p className="mt-1.5 text-xs font-medium text-[#78857E]">
                Leave empty if this schedule has no end date.
              </p>
            </div>

            {/* Note */}
            <div>
              <label className="mb-2 block text-sm font-bold text-[#18251F]">
                Note (optional)
              </label>

              <input
                type="text"
                placeholder="Add a note"
                {...register("note")}
                className={inputClass}
              />
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-semibold text-[#C62828]">
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate("/recurrings")}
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
                {loading ? "Saving..." : "Save Schedule"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateRecurring;
