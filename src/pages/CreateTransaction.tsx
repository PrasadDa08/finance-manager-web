
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { createTransaction } from "../api/transactions";
import { getAccounts } from "../api/accounts";
import { getCategories } from "../api/categories";
import { useToastStore } from "../store/toastStore";

const transactionSchema = z.object({
  account_id: z.coerce.number().min(1, "Please select an account"),
  category_id: z.coerce.number().min(1, "Please select a category"),
  type: z.enum(["income", "expense", "adjustment"]),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  note: z.string().optional(),
  transaction_date: z.string().min(1, "Date is required"),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

interface SelectOption {
  value: string | number;
  label: string;
  icon?: string;
}

const fieldHelp: Record<string, { title: string; body: string }> = {
  type: {
    title: "Type",
    body: "Income = money coming in. Expense = money going out. Adjustment = adjust balance.",
  },
  account_id: {
    title: "Account",
    body: "Which account this money moved in or out of.",
  },
  category_id: {
    title: "Category",
    body: "Why this money moved, e.g. Salary, Food, Rent.",
  },
  amount: {
    title: "Amount",
    body: "How much money moved in this transaction.",
  },
  transaction_date: {
    title: "Date",
    body: "When this transaction happened.",
  },
  note: {
    title: "Note",
    body: "Optional short detail about this transaction.",
  },
};

const typeLabel: Record<string, string> = {
  bank: "Bank",
  cash: "Cash",
  credit_card: "Credit Card",
  wallet: "Wallet",
};

const inputClass =
  "w-full border border-[#DCE8DE] bg-white rounded-xl px-3.5 py-3 text-sm text-[#18251F] placeholder:text-[#9AA59E] focus:outline-none focus:ring-2 focus:ring-[#25856A]/20 focus:border-[#25856A] transition";

function CustomDropdown({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string | number;
  onChange: (value: string | number) => void;
  options: SelectOption[];
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selected = options.find(
    (option) => String(option.value) === String(value)
  );

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative w-full">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
        className={`${inputClass} flex items-center justify-between gap-3 text-left ${
          open
            ? "border-[#25856A] ring-2 ring-[#25856A]/15"
            : ""
        }`}
      >
        <span
          className={
            selected ? "text-[#18251F]" : "text-[#9AA59E]"
          }
        >
          {selected ? selected.label : placeholder}
        </span>

        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#78857E"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full mt-2 z-[60] bg-white border border-[#E1EDE4] rounded-xl shadow-[0_8px_24px_rgba(20,61,50,0.12)] p-1.5 max-h-60 overflow-y-auto"
        >
          {options.length === 0 ? (
            <p className="text-sm text-[#78857E] text-center py-4">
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
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-3 rounded-lg text-sm text-left transition-colors ${
                    isSelected
                      ? "bg-[#DDF3E8] text-[#143D32] font-semibold"
                      : "text-[#18251F] hover:bg-[#F2FAF2]"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {option.icon && (
                      <span className="text-[#25856A] shrink-0">
                        {option.icon}
                      </span>
                    )}
                    <span className="truncate">{option.label}</span>
                  </span>

                  {isSelected && (
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#25856A"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="shrink-0"
                    >
                      <path d="m5 12 4 4L19 6" />
                    </svg>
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

function CreateTransaction() {
  const navigate = useNavigate();
  const showToast = useToastStore((s) => s.show);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [infoKey, setInfoKey] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "expense",
      transaction_date: new Date().toISOString().slice(0, 10),
      note: "",
      account_id: 0,
      category_id: 0,
    },
  });

  const selectedType = watch("type");

  useEffect(() => {
    const loadData = async () => {
      try {
        setFetching(true);

        const [accountsRes, categoriesRes] = await Promise.all([
          getAccounts(),
          getCategories(),
        ]);

        setAccounts(accountsRes.data.data || []);
        setCategories(categoriesRes.data.data || []);
      } catch (err) {
        setError("Failed to load accounts or categories");
      } finally {
        setFetching(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    setValue("category_id", 0);

  }, [selectedType, setValue]);

  let filteredCategories = categories.filter(
    (cat) => cat.type === selectedType
  );


  const accountOptions: SelectOption[] = accounts.map((account) => ({
    value: account.id,
    label: `${account.name} (${typeLabel[account.type] || account.type})`,
  }));

  const categoryOptions: SelectOption[] = filteredCategories.map(
    (category) => ({
      value: category.id,
      label: category.name,
    })
  );

  const typeOptions: SelectOption[] = [
    { value: "expense", label: "Expense", icon: "↗" },
    { value: "income", label: "Income", icon: "↙" },
    { value: "adjustment", label: "Adjustment", icon: "=" },
  ];

  const onSubmit = async (data: TransactionFormData) => {
    try {
      setLoading(true);
      setError(null);

      await createTransaction({
        account_id: data.account_id,
        category_id: data.category_id,
        type: data.type,
        amount: data.amount,
        note: data.note || undefined,
        transaction_date: data.transaction_date,
      });

      showToast("Transaction added", "success");
      navigate("/transactions");
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Failed to create transaction";

      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-[3px] border-[#DDF3E8] border-t-[#25856A] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-[#78857E]">Loading...</p>
        </div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] flex items-center justify-center p-4">
        <div className="bg-white border border-[#E1EDE4] rounded-2xl p-6 w-full max-w-md shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#DDF3E8] flex items-center justify-center mb-4">
            <span className="text-xl">₹</span>
          </div>

          <h1 className="text-xl font-bold text-[#143D32] mb-2">
            Add account first
          </h1>

          <p className="text-sm text-[#78857E] mb-5">
            You need at least one account before adding a transaction.
          </p>

          <Link
            to="/accounts/create"
            className="inline-flex items-center justify-center bg-[#143D32] hover:bg-[#1D5746] text-white text-sm font-semibold px-5 py-2.5 rounded-full"
          >
            + Add account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] p-3 sm:p-5 md:p-6">
      <div className="w-full max-w-xl mx-auto">
        <div className="mb-5">
          <h1 className="text-xl sm:text-2xl font-bold text-[#143D32] mb-1">
            Add Transaction
          </h1>
          <p className="text-sm text-[#78857E]">
            Record your income or expense
          </p>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-[#E1EDE4] shadow-[0_2px_10px_rgba(20,61,50,0.04)]">
          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-100 text-[#C84D4D] rounded-xl text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Type */}
            <div>
              <LabelWithInfo
                label="Type"
                onInfo={() => setInfoKey("type")}
              />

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
            </div>

            {/* Account */}
            <div>
              <LabelWithInfo
                label="Account"
                onInfo={() => setInfoKey("account_id")}
              />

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
                <p className="text-[#D96868] text-xs mt-1.5">
                  {errors.account_id.message}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <LabelWithInfo
                label="Category"
                onInfo={() => setInfoKey("category_id")}
              />

              <Controller
                name="category_id"
                control={control}
                render={({ field }) => (
                  <CustomDropdown
                    value={field.value}
                    onChange={field.onChange}
                    options={categoryOptions}
                    placeholder="Select category"
                  />
                )}
              />

              {errors.category_id && (
                <p className="text-[#D96868] text-xs mt-1.5">
                  {errors.category_id.message}
                </p>
              )}

              {filteredCategories.length === 0 && (
                <p className="text-xs text-[#78857E] mt-1.5">
                  No {selectedType} categories.{" "}
                  <Link
                    to="/categories/create"
                    className="text-[#25856A] font-semibold hover:underline"
                  >
                    Add one
                  </Link>
                </p>
              )}
            </div>

            {/* Amount */}
            <div>
              <LabelWithInfo
                label="Amount"
                onInfo={() => setInfoKey("amount")}
              />

              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#143D32] font-semibold">
                  ₹
                </span>

                <input
                  type="number"
                  step="0.01"
                  {...register("amount")}
                  placeholder="0.00"
                  className={`${inputClass} pl-9`}
                />
              </div>

              {errors.amount && (
                <p className="text-[#D96868] text-xs mt-1.5">
                  {errors.amount.message}
                </p>
              )}
            </div>

            {/* Date */}
            <div>
              <LabelWithInfo
                label="Date"
                onInfo={() => setInfoKey("transaction_date")}
              />

              <input
                type="date"
                {...register("transaction_date")}
                className={inputClass}
              />

              {errors.transaction_date && (
                <p className="text-[#D96868] text-xs mt-1.5">
                  {errors.transaction_date.message}
                </p>
              )}
            </div>

            {/* Note */}
            <div>
              <LabelWithInfo
                label="Note (optional)"
                onInfo={() => setInfoKey("note")}
              />

              <input
                type="text"
                {...register("note")}
                placeholder="Add a short note..."
                className={inputClass}
              />
            </div>

            {/* Buttons */}
            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#143D32] text-white font-semibold text-sm py-3 rounded-full hover:bg-[#1D5746] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Saving..." : "Save Transaction"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/transactions")}
                className="w-full bg-white border border-[#DCE8DE] text-[#52675D] font-semibold text-sm py-3 rounded-full hover:bg-[#F7F9F6] transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Information modal */}
      {infoKey && fieldHelp[infoKey] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E1EDE4] p-5 shadow-xl">
            <h2 className="text-lg font-bold text-[#143D32] mb-2">
              {fieldHelp[infoKey].title}
            </h2>

            <p className="text-sm text-[#78857E] mb-5 leading-relaxed">
              {fieldHelp[infoKey].body}
            </p>

            <button
              type="button"
              onClick={() => setInfoKey(null)}
              className="w-full bg-[#143D32] text-white text-sm font-semibold py-2.5 rounded-full hover:bg-[#1D5746]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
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
    <div className="flex items-center gap-1.5 mb-1.5">
      <span className="text-sm font-semibold text-[#18251F]">
        {label}
      </span>

      <button
        type="button"
        onClick={onInfo}
        aria-label={`Information about ${label}`}
        className="w-[17px] h-[17px] rounded-full border border-[#B7DCC8] bg-[#F2FAF2] text-[#25856A] flex items-center justify-center text-[10px] font-bold hover:bg-[#DDF3E8]"
      >
        i
      </button>
    </div>
  );
}

export default CreateTransaction;
