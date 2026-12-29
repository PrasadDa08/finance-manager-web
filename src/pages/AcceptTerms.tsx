import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { acceptTerms } from "../api/terms";
import { useAuthStore } from "../store/authStore";

function AcceptTerms() {
  const navigate = useNavigate();

  const setUser = useAuthStore((state) => state.setUser);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onAccept = async () => {
    if (!checked || loading) return;

    try {
      setLoading(true);
      setError(null);

      const res = await acceptTerms();

      if (res.data.user) {
        setUser(res.data.user);
      }

      navigate("/dashboard", { replace: true });
    } catch (e: any) {
      setError(
        e.response?.data?.message ||
          "Could not save acceptance. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F2FAF2] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#DCEAE0] bg-white p-6 shadow-lg">
        <h1 className="text-xl font-bold text-[#143D32]">
          Accept Terms to continue
        </h1>

        <p className="mt-2 text-sm text-[#78857E]">
          You need to agree to our Terms of Service and Privacy Policy to use
          Finance Manager.
        </p>

        <label className="mt-5 flex items-start gap-2.5 text-xs text-[#78857E]">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#25856A]"
          />

          <span>
            I agree to the{" "}
            <Link
              to="/terms"
              target="_blank"
              className="font-semibold text-[#25856A]"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy-policy"
              target="_blank"
              className="font-semibold text-[#25856A]"
            >
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <button
          type="button"
          disabled={!checked || loading}
          onClick={onAccept}
          className="mt-5 flex h-[46px] w-full items-center justify-center rounded-xl bg-[#143D32] text-sm font-bold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Saving..." : "Accept and continue"}
        </button>
      </div>
    </div>
  );
}

export default AcceptTerms;
