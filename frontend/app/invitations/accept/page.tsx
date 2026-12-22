
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { acceptInvitation } from "@/lib/api/invitations";

export default function AcceptInvitationPage() {
    const [invitationToken, setInvitationToken] = useState("");
    const [loginUrl, setLoginUrl] = useState("/login");
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        // Retrieve the invitation token from the URL.
        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");

        if (!token) {
            setError("The invitation link is invalid or missing its token.");
            return;
        }

        setInvitationToken(token);

        // Check whether the recipient is already logged in.
        const accessToken = localStorage.getItem("accessToken");

        if (accessToken) {
            setIsAuthenticated(true);
        } else {
            // Preserve the invitation URL so the recipient can return after login.
            const returnTo =
                window.location.pathname + window.location.search;

            setLoginUrl(
                `/login?returnTo=${encodeURIComponent(returnTo)}`
            );
        }
    }, []);

    async function handleAcceptInvitation() {
        setError("");
        setLoading(true);

        try {
            const accessToken = localStorage.getItem("accessToken");

            if (!accessToken) {
                setIsAuthenticated(false);
                throw new Error("Please log in before accepting this invitation.");
            }

            await acceptInvitation(invitationToken, accessToken);

            setSuccess(true);

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to accept the invitation."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-bold text-slate-900">
                        Organisation Invitation
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        You've been invited to join an organisation on CloudOps.
                    </p>
                </div>

                {success ? (
                    <div className="text-center">
                        <div className="mb-4 text-4xl text-emerald-500">
                            ✓
                        </div>

                        <h2 className="text-lg font-semibold text-slate-900">
                            Invitation accepted!
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            You are now a member of the organisation.
                        </p>

                        <Link
                            href="/dashboard"
                            className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            Go to Dashboard
                        </Link>
                    </div>

                ) : !invitationToken ? (
                    <p className="text-center text-sm text-red-600">
                        {error || "Checking invitation link..."}
                    </p>

                ) : !isAuthenticated ? (
                    <div className="text-center">
                        <p className="mb-5 text-sm text-slate-600">
                            Please log in to your CloudOps account before
                            accepting this invitation.
                        </p>

                        <Link
                            href={loginUrl}
                            className="inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            Log in to continue
                        </Link>
                    </div>

                ) : (
                    <div className="text-center">
                        <p className="mb-5 text-sm text-slate-600">
                            Please confirm that you want to accept this
                            organisation invitation.
                        </p>

                        <button
                            type="button"
                            onClick={handleAcceptInvitation}
                            disabled={loading}
                            className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading
                                ? "Accepting invitation..."
                                : "Accept Invitation"}
                        </button>
                    </div>
                )}

                {error && invitationToken && (
                    <p className="mt-5 rounded-lg bg-red-50 p-3 text-center text-sm text-red-600">
                        {error}
                    </p>
                )}

            </div>
        </main>
    );
}
