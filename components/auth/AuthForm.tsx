"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { authClient } from "@/lib/auth-client";

type Mode = "login" | "register";

type Props = {
  mode: Mode;
  /** Where to go after signing in (already validated as a same-site path). */
  redirectTo?: string;
};

const inputClass =
  "w-full rounded-xl border border-line bg-white/[0.04] px-4 py-3 text-base text-cream placeholder:text-subtle outline-none transition-colors focus:border-brand-400 focus-visible:ring-2 focus-visible:ring-brand-400/40";

export function AuthForm({ mode, redirectTo }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isRegister = mode === "register";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");

    if (isRegister && name.length < 2) return setError("Please enter your name.");
    if (!email.includes("@")) return setError("Please enter a valid email address.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (isRegister && password !== confirm) return setError("Passwords do not match.");

    setPending(true);
    const result = isRegister
      ? await authClient.signUp.email({ name, email, password })
      : await authClient.signIn.email({ email, password });

    if (result.error) {
      setPending(false);
      setError(result.error.message ?? "Something went wrong. Please try again.");
      return;
    }

    trackEvent(isRegister ? "sign_up" : "login", { method: "email" });

    // Read the fresh session to route admins to the dashboard.
    const { data: session } = await authClient.getSession();
    const isAdmin = session?.user.role === "admin";
    const destination =
      redirectTo && (isAdmin || !redirectTo.startsWith("/dashboard"))
        ? redirectTo
        : isAdmin
          ? "/dashboard"
          : "/";
    router.replace(destination);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {isRegister && (
        <div className="space-y-1.5">
          <label htmlFor="name" className="text-sm font-medium text-cream/85">
            Full name
          </label>
          <input id="name" name="name" type="text" autoComplete="name" required className={inputClass} placeholder="Your name…" />
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium text-cream/85">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          required
          className={inputClass}
          placeholder="you@company.com"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-medium text-cream/85">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={isRegister ? "new-password" : "current-password"}
            required
            minLength={8}
            className={`${inputClass} pr-12`}
            placeholder={isRegister ? "At least 8 characters…" : "Your password…"}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-cream"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {isRegister && (
        <div className="space-y-1.5">
          <label htmlFor="confirm" className="text-sm font-medium text-cream/85">
            Confirm password
          </label>
          <input
            id="confirm"
            name="confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            className={inputClass}
            placeholder="Repeat your password…"
          />
        </div>
      )}

      <p aria-live="polite" className="min-h-5 text-sm text-red-300">
        {error}
      </p>

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold uppercase tracking-wide text-cream transition-[background-color,transform] hover:bg-brand-500 active:scale-[0.99] disabled:opacity-70"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {isRegister ? "Create account" : "Log in"}
      </button>

      <p className="text-center text-sm text-muted">
        {isRegister ? "Already have an account? " : "New here? "}
        <Link
          href={isRegister ? "/login" : "/register"}
          className="font-medium text-brand-300 underline-offset-4 hover:underline"
        >
          {isRegister ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
