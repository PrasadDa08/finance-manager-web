
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import { getCategory, updateCategory } from "../api/categories";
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
    body: "Used as the category badge color in lists.",
  },
};

const presetColors = [
  "#0F766E",
  "#E11D48",
  "#25856A",
  "#143D32",
  "#E5A94B",
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#F97316",
  "#64748B",
  "#14B8A6",
  "#A3A3A3",
];

function Icon({
  name,
  size = 18,
}: {
  name: "chevron" | "check" | "info" | "close" | "palette";
  size?: number;
}) {
  const paths = {
    chevron: <path d="m6 9 6 6 6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5m0-8h.01" />
      </>
    ),
    close: <path d="m18 6-12 12M6 6l12 12" />,
    palette: (
      <>
        <path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.7-3.1 1.5 1.5 0 0 1 1.3-2.3H18a3 3 0 0 0 3-3c0-5.3-4-9.6-9-9.6Z" />
        <circle cx="7.5" cy="10" r="1" />
        <circle cx="11" cy="7" r="1" />
        <circle cx="15.5" cy="8" r="1" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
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
    <div className="flex items-center gap-1.5 mb-1.5">
      <span className="text-sm font-bold text-[#18251F]">{label}</span>

      <button
        type="button"
        onClick={onInfo}
        className="flex h-5 w-5 items-center justify-center rounded-full border border-[#DDF3E8] text-[#25856A] transition hover:bg-[#DDF3E8]"
        aria-label={`Information about ${label}`}
      >
        <Icon name="info" size={12} />
      </button>
    </div>
  );
}

function CustomDropdown({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const selected = options.find((option) => option.value === value);

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between rounded-xl border border-[#DDF3E8] bg-white px-3.5 py-2.5 text-left text-sm text-[#18251F] outline-none transition focus:border-[#25856A] focus:ring-2 focus:ring-[#DDF3E8]"
      >
        <span>{selected?.label || "Select type"}</span>

        <span className="text-[#143D32]">
          <Icon name="chevron" size={17} />
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-[#DDF3E8] bg-white p-1.5 shadow-lg">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
                value === option.value
                  ? "bg-[#DDF3E8] font-semibold text-[#143D32]"
                  : "text-[#18251F] hover:bg-[#F2FAF2]"
              }`}
            >
              {option.label}

              {value === option.value && (
                <Icon name="check" size={16} />
              )}
            </button>
          ))}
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
  value?: string;
  displayColor: string;
  onChange: (color: string) => void;
}) {
  const colorInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2.5">
      {/* Selected color preview */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className="h-6 w-6 rounded-md border border-black/10"
            style={{ backgroundColor: displayColor }}
          />

          <span className="text-xs font-medium text-[#78857E]">
            {value ? "Selected color" : "Default color"}
          </span>
        </div>

        <span className="text-xs font-semibold text-[#78857E]">
          {displayColor.toUpperCase()}
        </span>
      </div>

      {/* Preset colors */}
      <div className="flex flex-wrap gap-1.5">
        {presetColors.map((color) => {
          const selected =
            value?.toLowerCase() === color.toLowerCase();

          return (
            <button
              key={color}
              type="button"
              onClick={() => onChange(color)}
              aria-label={`Select color ${color}`}
              className={`flex h-6 w-6 items-center justify-center rounded-full transition ${
                selected
                  ? "outline outline-2 outline-offset-2 outline-[#143D32]"
                  : "border border-black/10 hover:scale-110"
              }`}
              style={{ backgroundColor: color }}
            >
              {selected && (
                <span className="text-white">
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

function EditCategory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToastStore((s) => s.show);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [infoKey, setInfoKey] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      type: "expense",
      color: "#E11D48",
    },
  });

  const selectedType = watch("type");
  const selectedColor = watch("color");

  const displayColor =
    selectedColor ||
    (selectedType === "income" ? "#0F766E" : "#E11D48");

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        setFetching(true);
        setError(null);

        const response = await getCategory(Number(id));
        const category = response.data.data;

        reset({
          name: category.name,
          type: category.type,
          color:
            category.color ||
            (category.type === "income" ? "#0F766E" : "#E11D48"),
        });
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load category");
      } finally {
        setFetching(false);
      }
    };

    fetchCategory();
  }, [id, reset]);

  const onSubmit = async (data: CategoryFormData) => {
    try {
      setLoading(true);
      setError(null);

      await updateCategory(Number(id), {
        name: data.name,
        type: data.type,
        color:
          data.color ||
          (data.type === "income" ? "#0F766E" : "#E11D48"),
      });

      showToast("Category updated", "success");
      navigate("/categories");
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Failed to update category";

      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#DDF3E8] bg-white px-3.5 py-2.5 text-sm text-[#18251F] outline-none transition placeholder:text-[#9AA79F] focus:border-[#25856A] focus:ring-2 focus:ring-[#DDF3E8]";

  if (fetching) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#F2FAF2]">
        <p className="text-sm font-medium text-[#78857E]">
          Loading category...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#F2FAF2] p-3 md:p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#DDF3E8] bg-white p-4 shadow-sm md:p-7">
        <div className="mb-4 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#143D32]">
            Edit Category
          </h1>

          <p className="mt-1 text-sm text-[#78857E]">
            Update category details
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm text-[#D96868]">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-3 md:space-y-5"
        >
          {/* Name */}
          <div>
            <LabelWithInfo
              label="Name"
              onInfo={() => setInfoKey("name")}
            />

            <input
              type="text"
              {...register("name")}
              placeholder="Enter category name"
              className={inputClass}
            />

            {errors.name && (
              <p className="mt-1 text-xs text-[#D96868]">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Type */}
          <div>
            <LabelWithInfo
              label="Type"
              onInfo={() => setInfoKey("type")}
            />

            <CustomDropdown
              value={selectedType}
              options={[
                { label: "Expense", value: "expense" },
                { label: "Income", value: "income" },
              ]}
              onChange={(value) =>
                setValue("type", value as "income" | "expense", {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
            />
          </div>

          {/* Color */}
          <div>
            <LabelWithInfo
              label="Color (optional)"
              onInfo={() => setInfoKey("color")}
            />

            <CustomColorPicker
              value={selectedColor}
              displayColor={displayColor}
              onChange={(color) =>
                setValue("color", color, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
            />
          </div>

          {/* Actions */}
          <div className="space-y-2 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#143D32] py-2.5 text-sm font-bold text-white transition hover:bg-[#1B5142] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Updating..." : "Update Category"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/categories")}
              className="w-full rounded-xl border border-[#DDF3E8] bg-white py-2.5 text-sm font-semibold text-[#143D32] transition hover:bg-[#F2FAF2]"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* Information modal */}
      {infoKey && fieldHelp[infoKey] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#DDF3E8] bg-white p-5 shadow-xl">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#143D32]">
                {fieldHelp[infoKey].title}
              </h2>

              <button
                type="button"
                onClick={() => setInfoKey(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#78857E] hover:bg-[#F2FAF2]"
                aria-label="Close information"
              >
                <Icon name="close" />
              </button>
            </div>

            <p className="mb-4 text-sm leading-relaxed text-[#78857E]">
              {fieldHelp[infoKey].body}
            </p>

            <button
              type="button"
              onClick={() => setInfoKey(null)}
              className="w-full rounded-xl bg-[#143D32] py-2.5 text-sm font-bold text-white transition hover:bg-[#1B5142]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default EditCategory;
