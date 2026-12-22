"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Cloud,
  Eye,
  EyeOff,
  User,
  Mail,
  LockKeyhole,
  Building2,
  ShieldCheck,
} from "lucide-react";



const isFormValid = (
  firstName: string,
  lastName: string,
  email: string,
  password: string
) => {
      const passwordValid =
              password.length >= 8 &&
              password.length <= 72 &&
              /[a-z]/.test(password) &&
              /[A-Z]/.test(password) &&
              /\d/.test(password) &&
              /[^A-Za-z0-9\s]/.test(password) &&
              !/\s/.test(password);
  return (
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
   passwordValid 
  );
};


function  RegisterForm() {
const router = useRouter();

const searchParams = useSearchParams();



const [formValues, setFormValues] = useState({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
});


useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const destination = params.get("returnTo");

    if (
        destination &&
        destination.startsWith("/") &&
        !destination.startsWith("//") &&
        !destination.includes("\\")
    ) {
        setReturnTo(destination);

        // Preserve the invitation while email verification is pending.
        localStorage.setItem("pendingReturnTo", destination);
    }
}, []);

const formIsValid = isFormValid(
  formValues.firstName,
  formValues.lastName,
  formValues.email,
  formValues.password
);

const [showPassword, setShowPassword] = useState(false);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState("");
const [success, setSuccess] = useState(false);
const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
const [returnTo, setReturnTo] = useState<string | null>(null);

const validateField = (name: string, value: string) => {
  let message = "";

  switch (name) {
    case "firstName":
      if (!value.trim()) {
        message = "First name is required";
      }
      break;

    case "lastName":
      if (!value.trim()) {
        message = "Last name is required";
      }
      break;

    case "email":
      if (!value.trim()) {
        message = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message = "Please enter a valid email address";
      }
      break;



  }

  setFieldErrors((previous) => {
    const updated = { ...previous };

    if (message) {
      updated[name] = message;
    } else {
      delete updated[name];
    }

    return updated;
  });
};

const handleSubmit = async (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  const form = event.currentTarget;
  const formData = new FormData(form);

  const registrationData = {
    firstName: String(formData.get("firstName") ?? "").trim(),
    lastName: String(formData.get("lastName") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
      returnTo: returnTo,

  };

  setError("");
  setFieldErrors({});
  setSuccess(false);
  setIsLoading(true);

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080"}/api/v1/auth/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrationData),
      }
    );

   
const data = await response.json().catch(() => null);


if (!response.ok) {
  const backendErrors = data?.errors;

  if (
    backendErrors &&
    typeof backendErrors === "object" &&
    !Array.isArray(backendErrors)
  ) {
    const extractedFieldErrors: Record<string, string> = {};

    Object.entries(backendErrors).forEach(([field, message]) => {
      if (typeof message === "string") {
        extractedFieldErrors[field] = message;
      }
    });

   

    if (Object.keys(extractedFieldErrors).length > 0) {
      setFieldErrors(extractedFieldErrors);

      setError("");
    } else {
      setError(data?.message || "Registration failed.");
    }
  } else {
    setError(
      data?.message ||
      data?.detail ||
      data?.error ||
      "Registration failed. Please try again."
    );
  }

  return;
}


    setSuccess(true);


  } catch (err) {
    setError("Unable to connect to the server. Please try again.");
  } finally {
    setIsLoading(false);
  }
};


  return (
    <main className="auth-background auth-grid flex min-h-screen items-center justify-center px-5 py-10">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        <section className="hidden flex-col justify-between bg-slate-950 p-12 text-white md:flex">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-600 p-2.5">
                <Cloud size={25} />
              </div>
              <span className="text-2xl font-bold">
                Cloud<span className="text-blue-400">Ops</span>
              </span>
            </div>

            <div className="mt-28">
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                Start building
              </p>
              <h1 className="max-w-md text-4xl font-bold leading-tight">
                Bring your engineering operations together.
              </h1>
              <p className="mt-6 max-w-md leading-7 text-slate-400">
                Create your workspace and get a central place to manage
                infrastructure, organisations and engineering teams.
              </p>
            </div>

            <div className="mt-12 space-y-5">
              <p className="flex items-center gap-3 text-sm text-slate-300">
                <ShieldCheck className="text-blue-400" size={20} />
                Organisation-level access control
              </p>
              <p className="flex items-center gap-3 text-sm text-slate-300">
                <Building2 className="text-blue-400" size={20} />
                Your own engineering workspace
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            © 2026 CloudOps. Built for modern engineering teams.
          </p>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-md">
            <div className="mb-7 flex items-center gap-2 md:hidden">
              <div className="rounded-lg bg-blue-600 p-2 text-white">
                <Cloud size={22} />
              </div>
              <span className="text-xl font-bold">
                Cloud<span className="text-blue-600">Ops</span>
              </span>
            </div>

            <p className="text-sm font-semibold text-blue-600">
              GET STARTED
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Create your account
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Set up your CloudOps account and organisation.
            </p>

            <form
              className="mt-7 space-y-4"
              onSubmit={handleSubmit}
            >
              {error && (
                  <div className="mb-4 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

            {success && (
                <div
                    role="status"
                    className="mb-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700"
                >
                    Registration successful! A verification email has been sent to your email address.

                    <p className="mt-3">
                        Please verify your email before logging in.
                    </p>

                    <Link
                        href={
                            returnTo
                                ? `/login?returnTo=${encodeURIComponent(returnTo)}`
                                : "/login"
                        }
                        className="mt-3 inline-block font-semibold text-blue-700 hover:text-blue-800"
                    >
                        Continue to Login
                    </Link>
                </div>
            )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="firstName" className="mb-2 block text-sm font-medium text-slate-700">
                    First name
                  </label>
                  <div className="relative">
                    <User size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="firstName"
                      name="firstName"
                      onChange={(e) =>{
                          const value = e.target.value;

                          setFormValues((prev) => ({
                            ...prev,
                            firstName: value,
                          }));
                          validateField("firstName", value);
                        }}
                      type="text"
                      placeholder="John"
                      required
                      autoComplete="given-name"
                      className="w-full rounded-xl border border-slate-200 py-3 pl-9 pr-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                    {fieldErrors.firstName && (
                      <p className="mt-1 text-sm text-red-600">
                        {fieldErrors.firstName}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="lastName" className="mb-2 block text-sm font-medium text-slate-700">
                    Last name
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    placeholder="Doe"
                    onChange={(e) =>{
                          const value = e.target.value;

                          setFormValues((prev) => ({
                            ...prev,
                            lastName: value,
                          }));
                          validateField("lastName", value);
                        }}
                    required
                    autoComplete="family-name"
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                  {fieldErrors.lastName && (
                    <p className="mt-1 text-sm text-red-600">
                      {fieldErrors.lastName}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                  Email
                </label>
                <div className="relative">
                  <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="your@Email.com"
                    onChange={(e) =>{
                          const value = e.target.value;

                          setFormValues((prev) => ({
                            ...prev,
                            email: value,
                          }));
                          validateField("email", value);
                        }}
                    required
                    autoComplete="email"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-sm text-red-600">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>


              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={formValues.password}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-12 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
    
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                  {fieldErrors.password && (
                    <p className="mt-1 text-sm text-red-600">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>
                    <div className="mt-3 space-y-1 text-xs text-gray-500">
                        <p className={formValues.password.length >= 8 ? "text-green-600" : ""}>
                            ✓ At least 8 characters
                        </p>
                        <p className={/[A-Z]/.test(formValues.password) ? "text-green-600" : ""}>
                            ✓ One uppercase letter
                        </p>
                        <p className={/[a-z]/.test(formValues.password) ? "text-green-600" : ""}>
                            ✓ One lowercase letter
                        </p>
                        <p className={/\d/.test(formValues.password) ? "text-green-600" : ""}>
                            ✓ One number
                        </p>
                        <p className={/[^A-Za-z0-9\s]/.test(formValues.password) ? "text-green-600" : ""}>
                            ✓ One special character
                        </p>
                        <p className={!/\s/.test(formValues.password) && formValues.password.length > 0 ? "text-green-600" : ""}>
                            ✓ No spaces
                        </p>
                    </div>
              </div>

                <button
                  type="submit"
                  disabled={!formIsValid || isLoading}
                  className={`w-full rounded-lg py-3 font-semibold transition ${
                    !formIsValid || isLoading
                      ? "bg-gray-400 cursor-not-allowed opacity-60"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  {isLoading ? "Creating Account..." : "Create Account"}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}



export default function RegisterPage() {
    return (
        <Suspense fallback={
            <div className="flex min-h-screen items-center justify-center">
                Loading registration page...
            </div>
        }>
            <RegisterForm />
        </Suspense>
    );
}