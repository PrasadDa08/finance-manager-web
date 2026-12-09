import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories, deleteCategory } from "../api/categories";
import { useToastStore } from "../store/toastStore";
import ConfirmModal from "../components/ConfirmModal";

interface Category {
  id: number;
  name: string;
  type: "income" | "expense";
  icon?: string | null;
  color?: string | null;
  is_default: boolean;
  user_id: number | null;
}

function Icon({
  name,
  size = 18,
}: {
  name: "info" | "edit" | "delete" | "more" | "close";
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
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );
    case "edit":
      return (
        <svg {...common}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
        </svg>
      );
    case "delete":
      return (
        <svg {...common}>
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="m19 6-1 14H6L5 6" />
          <path d="M10 11v5M14 11v5" />
        </svg>
      );
    case "more":
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="1" fill="currentColor" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
          <circle cx="12" cy="19" r="1" fill="currentColor" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      );
  }
}

function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);
  const showToast = useToastStore((s) => s.show);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getCategories();
        setCategories(response.data.data || []);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      setDeleting(true);
      await deleteCategory(deleteId);

      setCategories((prev) => prev.filter((c) => c.id !== deleteId));
      showToast("Category deleted", "success");
      setDeleteId(null);
      setOpenMenuId(null);
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Failed to delete category",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  const totalCategories = categories.length;

  const customCategories = categories.filter(
    (category) => !(category.is_default || category.user_id === null),
  ).length;

  const isSystemCategory = (category: Category) =>
    category.is_default || category.user_id === null;

  const getCategoryColor = (category: Category) =>
    category.color || (category.type === "income" ? "#25856A" : "#D96868");

  return (
    <div className="min-h-[calc(100vh-7rem)] bg-[#F2FAF2] p-4 md:p-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-[#18251F] md:text-3xl">
                Categories
              </h1>

              <button
                type="button"
                onClick={() => setShowInfo(true)}
                className="rounded-full p-1.5 text-[#25856A] transition hover:bg-[#DDF3E8]"
                aria-label="Category information"
              >
                <Icon name="info" size={20} />
              </button>
            </div>

            <p className="mt-1 text-sm text-[#78857E]">
              Organize your income and expenses
            </p>
          </div>

          <Link
            to="/categories/create"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#143D32] px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B5545] md:px-5"
          >
            <span className="text-lg leading-none">+</span>
            <span className="hidden sm:inline">Add Category</span>
            <span className="sm:hidden">Add</span>
          </Link>
        </div>

        {/* Summary */}
        {!loading && !error && (
          <div className="mb-6 grid grid-cols-2 gap-3 md:gap-5">
            <div className="flex items-center gap-3 rounded-2xl border border-[#DDF3E8] bg-white p-4 shadow-sm md:p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DDF3E8] text-[#25856A] md:h-14 md:w-14">
                <svg
                  width="25"
                  height="25"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                  <path d="m3 12 9 5 9-5" />
                  <path d="m3 16 9 5 9-5" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-[#78857E] md:text-sm">
                  Total Categories
                </p>
                <p className="text-2xl font-bold text-[#143D32] md:text-3xl">
                  {totalCategories}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#DDF3E8] bg-white p-4 shadow-sm md:p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DDF3E8] text-[#25856A] md:h-14 md:w-14">
                <svg
                  width="25"
                  height="25"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-[#78857E] md:text-sm">
                  Custom Categories
                </p>
                <p className="text-2xl font-bold text-[#143D32] md:text-3xl">
                  {customCategories}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="rounded-2xl border border-[#DDF3E8] bg-white p-10 text-center">
            <p className="text-sm text-[#78857E]">Loading categories...</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && categories.length === 0 && (
          <div className="rounded-2xl border border-[#DDF3E8] bg-white px-5 py-12 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#DDF3E8] text-2xl text-[#25856A]">
              +
            </div>
            <h2 className="font-semibold text-[#18251F]">
              No categories found
            </h2>
            <p className="mt-1 text-sm text-[#78857E]">
              Create a category to organize your transactions.
            </p>
            <Link
              to="/categories/create"
              className="mt-5 inline-flex rounded-xl bg-[#143D32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5545]"
            >
              Add Category
            </Link>
          </div>
        )}

        {/* Category list */}
        {!loading && !error && categories.length > 0 && (
          <div className="overflow-visible rounded-2xl border border-[#DDF3E8] bg-white shadow-sm">
            {categories.map((category, index) => {
              const isSystem = isSystemCategory(category);
              const categoryColor = getCategoryColor(category);
              const initial = category.name.trim().charAt(0).toUpperCase();
              const initialTextColor = getContrastText(categoryColor);

              return (
                <div
                  key={category.id}
                  className={`relative flex items-center gap-3 px-4 py-4 md:px-6 ${
                    index !== categories.length - 1
                      ? "border-b border-[#E7F1EB]"
                      : ""
                  } ${isSystem ? "bg-[#F8FCF9]" : "bg-white"}`}
                >
                  {/* Initial avatar */}
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full md:h-14 md:w-14"
                    style={{ backgroundColor: categoryColor }}
                  >
                    <span
                      className="select-none text-xl font-bold uppercase leading-none md:text-2xl"
                      style={{ color: initialTextColor }}
                    >
                      {initial}
                    </span>
                  </div>

                  {/* Category details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <h3 className="truncate text-base font-bold text-[#18251F] md:text-lg">
                        {category.name}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          category.type === "income"
                            ? "bg-[#DDF3E8] text-[#176345]"
                            : "bg-[#FCE7E7] text-[#B83D3D]"
                        }`}
                      >
                        {category.type === "income" ? "Income" : "Expense"}
                      </span>

                      <span className="rounded-full bg-[#EDF2F0] px-3 py-1 text-xs font-medium text-[#53635B]">
                        {isSystem ? "System" : "Custom"}
                      </span>
                    </div>
                  </div>

                  {/* Desktop actions */}
                  {!isSystem && (
                    <div className="hidden shrink-0 items-center gap-2 md:flex">
                      <Link
                        to={`/categories/${category.id}/edit`}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#E5F7EE] px-3 py-2.5 text-sm font-semibold text-[#16845B] transition hover:bg-[#D2F1E1]"
                      >
                        <Icon name="edit" size={17} />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => setDeleteId(category.id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#FDEBEC] px-3 py-2.5 text-sm font-semibold text-[#D04452] transition hover:bg-[#FBD9DC]"
                      >
                        <Icon name="delete" size={17} />
                        Delete
                      </button>
                    </div>
                  )}

                  {/* Mobile actions menu */}
                  {!isSystem && (
                    <div
                      className="relative shrink-0 md:hidden"
                      ref={openMenuId === category.id ? menuRef : null}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId((current) =>
                            current === category.id ? null : category.id,
                          )
                        }
                        className="flex h-10 w-9 items-center justify-center rounded-lg text-[#53635B] transition hover:bg-[#EDF5EF]"
                        aria-label={`Actions for ${category.name}`}
                        aria-expanded={openMenuId === category.id}
                      >
                        <Icon name="more" size={21} />
                      </button>

                      {openMenuId === category.id && (
                        <div className="absolute bottom-11 right-0 z-[100] w-40 overflow-hidden rounded-xl border border-[#E1ECE5] bg-white p-1.5 shadow-xl">
                          <Link
                            to={`/categories/${category.id}/edit`}
                            onClick={() => setOpenMenuId(null)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#25856A] transition hover:bg-[#EAF7EF]"
                          >
                            <Icon name="edit" size={17} />
                            Edit
                          </Link>

                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setDeleteId(category.id);
                            }}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#D04452] transition hover:bg-[#FDEBEC]"
                          >
                            <Icon name="delete" size={17} />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Info modal */}
      {showInfo && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#143D32]">
                About Categories
              </h2>
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                className="rounded-lg p-2 text-[#78857E] hover:bg-[#F2FAF2]"
                aria-label="Close information"
              >
                <Icon name="close" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-[#53635B]">
              Categories help organize your income and expenses. System
              categories are provided by the app, while custom categories are
              created by you and can be edited or deleted.
            </p>

            <button
              type="button"
              onClick={() => setShowInfo(false)}
              className="mt-5 w-full rounded-xl bg-[#143D32] py-3 text-sm font-semibold text-white hover:bg-[#1B5545]"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmModal
        open={deleteId !== null}
        title="Delete Category"
        message="Are you sure you want to delete this category? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}

function getContrastText(bgColor?: string) {
  if (!bgColor) return "#FFFFFF";

  const hex = bgColor.replace("#", "");
  if (hex.length !== 6) return "#FFFFFF";

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 155 ? "#18251F" : "#FFFFFF";
}

export default Categories;
