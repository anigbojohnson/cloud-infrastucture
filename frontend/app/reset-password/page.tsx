
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function ResetPasswordForm() {
    const searchParams = useSearchParams();

    const token = searchParams.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!token) {
            setError("Invalid password reset link.");
            return;
        }

        if (newPassword.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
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

            setMessage(data.message);
            setNewPassword("");
            setConfirmPassword("");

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

                <div className="mb-8 text-center">

                    <h1 className="text-2xl font-bold text-gray-900">
                        Reset Your Password
                    </h1>

                    <p className="mt-3 text-sm text-gray-600">
                        Enter your new password below.
                    </p>

                </div>

                {message && (
                    <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
                        {message}
                    </div>
                )}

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

                            <input
                                id="newPassword"
                                type="password"
                                required
                                minLength={8}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                        </div>

                        <div className="mb-6">

                            <label
                                htmlFor="confirmPassword"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Confirm New Password
                            </label>

                            <input
                                id="confirmPassword"
                                type="password"
                                required
                                minLength={8}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                        </div>

                        <button
                            type="submit"
                            disabled={loading || !!message}
                            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? "Resetting..." : "Reset Password"}
                        </button>

                    </form>
                )}

                {message && (
                    <div className="mt-6 text-center">
                        <Link
                            href="/login"
                            className="font-medium text-blue-600 hover:underline"
                        >
                            Continue to Login
                        </Link>
                    </div>
                )}

                {!message && token && (
                    <div className="mt-6 text-center">
                        <Link
                            href="/login"
                            className="text-sm font-medium text-blue-600 hover:underline"
                        >
                            Back to Login
                        </Link>
                    </div>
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
