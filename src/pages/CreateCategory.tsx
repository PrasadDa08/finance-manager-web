
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { createCategory } from "../api/categories";
import { useToastStore } from "../store/toastStore";

const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  type: z.enum(["income", "expense"]),
  color: z.string().optional(),
});

type CategoryFormData = z.infer<typeof categorySchema>;

const fieldHelp: Record<string, { title: string; body: string }> = {
  name: {
    title: "Category name",
    body: "A short label for this type of money movement, e.g. Salary, Food, Rent.",
  },
  type: {
    title: "Category type",
    body: "Income = money coming in. Expense = money going out.",
  },
  color: {
    title: "Color",
    body: "Choose a color for your category badge. You can use a preset or create your own.",
  },
};

const presetColors = [
  "#E11D48",
  "#F97316",
  "#EAB308",
  "#16A34A",
  "#0D9488",
  "#25856A",
  "#0EA5E9",
  "#3B82F6",
  "#6366F1",
  "#8B5CF6",
  "#D946EF",
  "#64748B",
];

function Icon({
  name,
  size = 18,
}: {
  name: "info" | "chevron" | "check" | "close" | "palette";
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
  };

  switch (name) {
    case "info":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
      );

    case "chevron":
      return (
        <svg {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );

    case "close":
      return (
        <svg {...common}>
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      );

    case "palette":
      return (
        <svg {...common}>
          <path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 1.7-4.3 1.5 1.5 0 0 1 1-2.7H19a2 2 0 0 0 2-2c0-5-4-9-9-9Z" />
          <circle cx="7.5" cy="10" r="1" />
          <circle cx="11" cy="6.5" r="1" />
          <circle cx="16" cy="8" r="1" />
        </svg>
      );
  }
}

function LabelWithInfo({
  label,
  onInfo,
}: {
  label: string;
  onInfo: () => void;
}) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <span className="text-sm font-bold text-[#18251F]">
        {label}
      </span>

      <button
        type="button"
        onClick={onInfo}
        aria-label={`Information about ${label}`}
        className="w-5 h-5 rounded-full border border-[#CFE3D6] text-[#143D32] flex items-center justify-center hover:bg-[#DDF3E8] transition"
      >
        <Icon name="info" size={12} />
      </button>
    </div>
  );
}

function CustomDropdown({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: globalThis.MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
    };
  }, []);

  const selected = options.find(
    (option) => option.value === value
  );

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full flex items-center justify-between rounded-xl border border-[#CFE3D6] bg-white px-3.5 py-2.5 md:px-4 md:py-3 text-sm text-[#18251F] font-medium hover:border-[#25856A] focus:outline-none focus:ring-2 focus:ring-[#25856A]/20"
      >
        <span>{selected?.label || placeholder || "Select option"}</span>

        <span className={`transition-transform ${open ? "rotate-180" : ""}`}>
          <Icon name="chevron" size={18} />
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-2 z-40 bg-white border border-[#DCEBE2] rounded-xl shadow-xl p-1.5 max-h-48 overflow-y-auto">
          {options.map((option) => {
            const active = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-left transition ${
                  active
                    ? "bg-[#DDF3E8] text-[#143D32] font-bold"
                    : "text-[#18251F] hover:bg-[#F2FAF2]"
                }`}
              >
                {option.label}
                {active && <Icon name="check" size={17} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CustomColorPicker({
  value,
  displayColor,
  onChange,
}: {
  value: string;
  displayColor: string;
  onChange: (color: string) => void;
}) {
  const colorInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end gap-2">
        <span
          className="w-5 h-5 rounded-md border border-[#DCEBE2]"
          style={{ backgroundColor: displayColor }}
        />

        <span className="text-xs font-semibold text-[#18251F]">
          {value ? "Selected color" : "Default color"}
        </span>
      </div>

      {/* Preset colors */}
      <div className="flex flex-wrap items-center gap-1.5">
        {presetColors.map((color) => {
          const active = value === color;

          return (
            <button
              key={color}
              type="button"
              onClick={() => onChange(color)}
              aria-label={`Choose color ${color}`}
              aria-pressed={active}
              className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center border-2 transition ${
                active
                  ? "border-[#143D32] scale-105"
                  : "border-transparent hover:scale-105"
              }`}
              style={{ backgroundColor: color }}
            >
              {active && (
                <span className="text-white drop-shadow">
                  <Icon name="check" size={13} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Custom color - default device picker */}
      <button
        type="button"
        onClick={() => colorInputRef.current?.click()}
        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[#CFE3D6] hover:bg-[#F2FAF2] transition"
      >
        <span className="w-8 h-8 rounded-lg bg-[#DDF3E8] text-[#143D32] flex items-center justify-center">
          <Icon name="palette" size={18} />
        </span>

        <span className="flex-1 text-left text-sm font-semibold text-[#143D32]">
          Custom color
        </span>

        <Icon name="chevron" size={17} />
      </button>

      <input
        ref={colorInputRef}
        type="color"
        value={displayColor}
        onChange={(event) => onChange(event.target.value)}
        className="sr-only"
        aria-label="Choose custom category color"
      />
    </div>
  );
}

function CreateCategory() {
  const navigate = useNavigate();
  const showToast = useToastStore((s) => s.show);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [infoKey, setInfoKey] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      type: "expense",
      color: "",
    },
  });

  const selectedType = watch("type");
  const selectedColor = watch("color");

  const defaultColor =
    selectedType === "income" ? "#0F766E" : "#E11D48";

  const typeOptions = [
    { label: "Expense", value: "expense" },
    { label: "Income", value: "income" },
  ];

  const onSubmit = async (data: CategoryFormData) => {
    try {
      setLoading(true);
      setError(null);

      const payload = {
        name: data.name,
        type: data.type,
        color:
          data.color ||
          (data.type === "income" ? "#0F766E" : "#E11D48"),
        icon: "default",
      };

      await createCategory(payload);

      showToast("Category created", "success");
      navigate("/categories");
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        "Failed to create category";

      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#CFE3D6] bg-white px-3.5 py-2.5 md:px-4 md:py-3 text-sm text-[#18251F] placeholder:text-[#78857E] focus:outline-none focus:ring-2 focus:ring-[#25856A]/20 focus:border-[#25856A] transition";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] flex items-center justify-center p-3 md:p-6">
      <div className="bg-white p-4 md:p-7 rounded-2xl shadow-sm w-full max-w-xl border border-[#DCEBE2]">
        <div className="mb-4 md:mb-6">
          <h1 className="text-2xl font-bold text-[#143D32]">
            Add Category
          </h1>

          <p className="text-sm text-[#78857E] mt-1">
            Create an income or expense category
          </p>
        </div>

        {error && (
          <div className="mb-3 md:mb-5 p-3 bg-rose-50 border border-rose-100 text-[#BE123C] rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-3 md:space-y-5"
        >
          <div>
            <LabelWithInfo
              label="Name"
              onInfo={() => setInfoKey("name")}
            />

            <input
              type="text"
              {...register("name")}
              placeholder="e.g. Food, Salary"
              className={inputClass}
            />

            {errors.name && (
              <p className="text-[#BE123C] text-xs font-medium mt-1">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <LabelWithInfo
              label="Type"
              onInfo={() => setInfoKey("type")}
            />

            <CustomDropdown
              value={selectedType}
              onChange={(value) =>
                setValue(
                  "type",
                  value as "income" | "expense",
                  { shouldValidate: true }
                )
              }
              options={typeOptions}
              placeholder="Select category type"
            />
          </div>

          <div>
            <LabelWithInfo
              label="Color (optional)"
              onInfo={() => setInfoKey("color")}
            />

            <CustomColorPicker
              value={selectedColor || ""}
              displayColor={selectedColor || defaultColor}
              onChange={(color) =>
                setValue("color", color, {
                  shouldValidate: true,
                })
              }
            />

            <p className="text-[11px] md:text-xs text-[#78857E] mt-1.5">
              Default color:{" "}
              <span className="font-semibold text-[#18251F]">
                {selectedType === "income" ? "Teal" : "Rose"}
              </span>{" "}
              if no color is selected.
            </p>
          </div>

          <div className="space-y-2 pt-1 md:pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#143D32] text-white py-2.5 md:py-3 rounded-xl font-semibold text-sm hover:bg-[#1C5142] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Create Category"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/categories")}
              className="w-full border border-[#CFE3D6] bg-white text-[#143D32] py-2.5 md:py-3 rounded-xl font-semibold text-sm hover:bg-[#F2FAF2] transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      {infoKey && fieldHelp[infoKey] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#DCEBE2] p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-[#143D32]">
                {fieldHelp[infoKey].title}
              </h2>

              <button
                type="button"
                onClick={() => setInfoKey(null)}
                aria-label="Close information"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#143D32] hover:bg-[#F2FAF2]"
              >
                <Icon name="close" />
              </button>
            </div>

            <p className="text-sm text-[#18251F] leading-relaxed mb-5">
              {fieldHelp[infoKey].body}
            </p>

            <button
              type="button"
              onClick={() => setInfoKey(null)}
              className="w-full bg-[#143D32] text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-[#1C5142] transition"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreateCategory;
