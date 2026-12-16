
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Loader2 } from "lucide-react";

const API_BASE_URL = "http://localhost:8080/api/v1";

export default function OrganizationOnboardingPage() {
    const router = useRouter();

    const [organizationName, setOrganizationName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");

        const name = organizationName.trim();

        if (!name) {
            setError("Please enter your organization name.");
            return;
        }

        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            router.replace("/login");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/organizations`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify({ name }),
                }
            );

            const responseText = await response.text();

            let data = null;

            if (responseText) {
                try {
                    data = JSON.parse(responseText);
                } catch {
                    data = null;
                }
            }
            if (response.status === 401) {
                localStorage.removeItem("accessToken");
                router.replace("/login");
                return;
            }
            if (!response.ok) {
                throw new Error(
                    data?.message || responseText || "Unable to create organization."
                );
            }

            router.replace("/dashboard");

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen flex items-center justify-center bg-gray-50 px-6 py-12">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-gray-200">

                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                        <Building2 size={28} />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900">
                        Create your organization
                    </h1>

                    <p className="mt-2 text-sm text-gray-600">
                        Set up your organization to get started with CloudOps.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label
                            htmlFor="organizationName"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Organization name
                        </label>

                        <input
                            id="organizationName"
                            type="text"
                            value={organizationName}
                            onChange={(event) =>
                                setOrganizationName(event.target.value)
                            }
                            placeholder="e.g. Cloud Solutions"
                            maxLength={150}
                            disabled={loading}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                        />
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !organizationName.trim()}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Creating organization...
                            </>
                        ) : (
                            "Create organization"
                        )}
                    </button>

                </form>
            </div>
        </main>
    );
}
