import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { AuthShell, Field } from "@/pages/Login";
import { ArrowRight } from "@phosphor-icons/react";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setBusy(true);
    try {
      await register(email.trim(), name.trim(), password);
      toast.success("Account created");
      navigate("/app/dashboard", { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create account" overline="ACCESS · 02">
      <form onSubmit={onSubmit} className="space-y-5">
        <Field
          label="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          testid="register-name-input"
          placeholder="Ada Lovelace"
        />
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          testid="register-email-input"
          placeholder="you@company.com"
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          testid="register-password-input"
          placeholder="At least 6 characters"
        />
        <button
          type="submit"
          disabled={busy}
          data-testid="register-submit-btn"
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-black text-white font-mono text-sm uppercase tracking-widest btn-brutal border-2 border-black disabled:opacity-50"
        >
          {busy ? "Creating…" : "Create account"} <ArrowRight size={16} weight="bold" />
        </button>
      </form>
      <p className="mt-8 text-sm text-zinc-600">
        Already have an account?{" "}
        <Link to="/login" data-testid="register-go-login" className="font-semibold underline underline-offset-4">
          Sign in →
        </Link>
      </p>
    </AuthShell>
  );
}
