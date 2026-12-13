"use client";

"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Cloud,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Zap,
  CheckCircle2
} from "lucide-react";


function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const searchParams = useSearchParams();

  const emailVerified = searchParams.get("verified") === "true";


  return (
    <main className="auth-background auth-grid flex min-h-screen items-center justify-center px-5 py-10">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        <section className="hidden flex-col justify-between bg-slate-950 p-12 text-white md:flex">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-600 p-2.5">
                <Cloud size={25} />
              </div>
              <span className="text-2xl font-bold tracking-tight">
                Cloud<span className="text-blue-400">Ops</span>
              </span>
            </div>

            <div className="mt-28">
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                Infrastructure, simplified
              </p>
              <h1 className="max-w-md text-4xl font-bold leading-tight">
                Your cloud infrastructure. One powerful platform.
              </h1>
              <p className="mt-6 max-w-md leading-7 text-slate-400">
                Manage your cloud environments, teams and infrastructure
                resources with visibility and control.
              </p>
            </div>

            <div className="mt-12 space-y-5">
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <ShieldCheck className="text-blue-400" size={20} />
                Secure organisation management
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <Zap className="text-blue-400" size={20} />
                Centralised infrastructure visibility
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            © 2026 CloudOps. Built for modern engineering teams.
          </p>
        </section>

        <section className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">
            <div className="mb-10 flex items-center gap-2 md:hidden">
              <div className="rounded-lg bg-blue-600 p-2 text-white">
                <Cloud size={22} />
              </div>
              <span className="text-xl font-bold">
                Cloud<span className="text-blue-600">Ops</span>
              </span>
            </div>

            <p className="text-sm font-semibold text-blue-600">
              WELCOME BACK
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Sign in to CloudOps
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              Enter your account details to access your workspace.
            </p>

            {emailVerified && (
              <div
                role="status"
                className="mt-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
              >
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-green-600"
                />
                <p>
                  Your email has been successfully verified. You can now log
                  in.
                </p>
              </div>
            )}

            <form
              className="mt-9 space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                alert("Login API integration is our next step.");
              }}
            >
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    required
                    autoComplete="email"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-slate-700"
                  >
                    Password
                  </label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                       Forgot password?
                    </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-12 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                Sign in
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Create an account
              </Link>
            </p>

            <p className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={15} />
              Secure access to your infrastructure
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}



export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LoginForm />
    </Suspense>
  );
}