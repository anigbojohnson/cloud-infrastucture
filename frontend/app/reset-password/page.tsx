
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function ResetPasswordForm() {
    const searchParams = useSearchParams();

    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const token = searchParams.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const passwordValid =
    newPassword.length >= 8 &&
    newPassword.length <= 72 &&
    /[a-z]/.test(newPassword) &&
    /[A-Z]/.test(newPassword) &&
    /\d/.test(newPassword) &&
    /[^A-Za-z0-9\s]/.test(newPassword) &&
    !/\s/.test(newPassword);

    const passwordsMatch =
        newPassword === confirmPassword &&
        confirmPassword.length > 0;

    const isFormValid = passwordValid && passwordsMatch;
    
    
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!token) {
            setError("Invalid password reset link.");
            return;
        }

        if (!passwordValid) {
            setError(
                "Password must be 8–72 characters and contain uppercase, lowercase, number and special characters, with no spaces."
            );
            return;
        }

        if (!passwordsMatch) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/api/v1/auth/reset-password`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        token,
                        newPassword,
                    }),
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to reset your password."
                );
            }

            setNewPassword("");
            setConfirmPassword("");
            setMessage("Your password has been successfully updated. You can now sign in using your new password.");

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    
return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">

        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">

            {message ? (

                // SUCCESS SCREEN
                <div className="text-center">

                    <div className="mb-5 flex justify-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-green-700 text-green-700">
                            <span className="text-3xl font-bold">✓</span>
                        </div>
                    </div>

                    <h1 className="text-xl font-semibold text-gray-900">
                        Password Reset Successful
                    </h1>

                    <p className="mt-4 text-sm text-gray-600">
                        Your password has been successfully updated.
                        You can now sign in using your new password.
                    </p>

                    <div className="mt-8">
                        <Link
                            href="/login"
                            className="flex items-center justify-center gap-3 py-3 font-semibold text-gray-900 transition-colors hover:text-blue-600"
                        >
                            <span>←</span>
                            Return to Login
                        </Link>
                    </div>

                </div>

            ) : (

                // RESET PASSWORD SCREEN
                <>

                    <div className="mb-8 text-center">

                        <h1 className="text-2xl font-bold text-gray-900">
                            Reset Your Password
                        </h1>

                        <p className="mt-3 text-sm text-gray-600">
                            Enter your new password below.
                        </p>

                    </div>

                    {error && (
                        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {!token ? (

                        <div className="text-center">

                            <p className="mb-5 text-sm text-red-600">
                                Your password reset link is invalid or missing.
                            </p>

                            <Link
                                href="/forgot-password"
                                className="font-medium text-blue-600 hover:underline"
                            >
                                Request another reset link
                            </Link>

                        </div>

                    ) : (

                        <form onSubmit={handleSubmit}>

                            <div className="mb-5">

                                <label
                                    htmlFor="newPassword"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    New Password
                                </label>

                                <div className="relative">
                                    <input
                                        id="newPassword"
                                        type={showNewPassword ? "text" : "password"}
                                        required
                                        minLength={8}
                                        maxLength={72}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Enter new password"
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-12 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                                        aria-label={showNewPassword ? "Hide password" : "Show password"}
                                    >
                                        {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>

                                <div className="mt-3 space-y-1 text-xs text-gray-500">
                                    <p className={newPassword.length >= 8 ? "text-green-600" : ""}>
                                        ✓ At least 8 characters
                                    </p>
                                    <p className={/[A-Z]/.test(newPassword) ? "text-green-600" : ""}>
                                        ✓ One uppercase letter
                                    </p>
                                    <p className={/[a-z]/.test(newPassword) ? "text-green-600" : ""}>
                                        ✓ One lowercase letter
                                    </p>
                                    <p className={/\d/.test(newPassword) ? "text-green-600" : ""}>
                                        ✓ One number
                                    </p>
                                    <p className={/[^A-Za-z0-9\s]/.test(newPassword) ? "text-green-600" : ""}>
                                        ✓ One special character
                                    </p>
                                    <p className={!/\s/.test(newPassword) && newPassword.length > 0 ? "text-green-600" : ""}>
                                        ✓ No spaces
                                    </p>
                                </div>

                            </div>

                            <div className="mb-6">

                                <label
                                    htmlFor="confirmPassword"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    Confirm New Password
                                </label>

                                <div className="relative">
                                    <input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        required
                                        minLength={8}
                                        maxLength={72}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm new password"
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-12 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                    >
                                        {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>

                            </div>

                            <button
                                type="submit"
                                disabled={loading || !isFormValid}
                                className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? "Resetting..." : "Reset Password"}
                            </button>

                        </form>

                    )}

                    {token && (
                        <div className="mt-6 text-center">
                            <Link
                                href="/login"
                                className="text-sm font-medium text-blue-600 hover:underline"
                            >
                                Back to Login
                            </Link>
                        </div>
                    )}

                </>

            )}

        </div>

    </main>
);

}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="flex min-h-screen items-center justify-center">
                Loading...
            </div>
        }>
            <ResetPasswordForm />
        </Suspense>
    );
}
