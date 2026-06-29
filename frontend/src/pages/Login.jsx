import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowRight } from "@phosphor-icons/react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email.trim(), password);
      toast.success("Signed in");
      const to = location.state?.from?.pathname || "/app/dashboard";
      navigate(to, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Sign in" overline="ACCESS · 01">
      <form onSubmit={onSubmit} className="space-y-5">
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          testid="login-email-input"
          placeholder="you@company.com"
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          testid="login-password-input"
          placeholder="••••••••"
        />
        <button
          type="submit"
          disabled={busy}
          data-testid="login-submit-btn"
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-black text-white font-mono text-sm uppercase tracking-widest btn-brutal border-2 border-black disabled:opacity-50"
        >
          {busy ? "Authenticating…" : "Enter dashboard"} <ArrowRight size={16} weight="bold" />
        </button>
      </form>
      <p className="mt-8 text-sm text-zinc-600">
        No account?{" "}
        <Link to="/register" data-testid="login-go-register" className="font-semibold underline underline-offset-4">
          Create one →
        </Link>
      </p>
      <p className="mt-4 text-xs text-zinc-500 font-mono">
        Admin demo: admin@resumeai.com / Admin@12345
      </p>
    </AuthShell>
  );
}

export function AuthShell({ title, overline, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#FAFAFA]">
      <div className="hidden lg:block relative border-r-2 border-black bg-black text-white overflow-hidden grain">
        <img
          src="https://images.pexels.com/photos/10257439/pexels-photo-10257439.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative h-full flex flex-col p-12">
          <Link to="/" className="font-display text-2xl">
            RESUME/AI<span className="text-[#E63946]">.</span>
          </Link>
          <div className="mt-auto">
            <div className="overline text-zinc-400 mb-4">MANIFESTO</div>
            <h2 className="font-display text-4xl xl:text-5xl uppercase tracking-tight leading-none">
              Resumes are read by robots first. We make sure they keep reading.
            </h2>
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-center px-8 lg:px-20 py-16">
        <div className="max-w-md w-full">
          <div className="overline mb-4">{overline}</div>
          <h1 className="font-display text-4xl uppercase tracking-tighter mb-8">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Field({ label, testid, ...props }) {
  return (
    <label className="block">
      <span className="overline mb-2 block">{label}</span>
      <input
        {...props}
        data-testid={testid}
        className="w-full border-2 border-black bg-white px-4 py-3 text-sm font-mono focus:outline-none focus:ring-0 focus:shadow-brutal-sm"
      />
    </label>
  );
}
