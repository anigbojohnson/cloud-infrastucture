
"use client";

import { useState } from "react";
import {
    createInvitation,
    type Invitation,
    type CreateInvitationRequest,
} from "@/lib/api/invitations";

interface InviteMemberFormProps {
    organizationId: string;
    token: string;
    onInvitationSent: (invitation: Invitation) => void;
    onCancel: () => void;
}

export default function InviteMemberForm({
    organizationId,
    token,
    onInvitationSent,
    onCancel,
}: InviteMemberFormProps) {

    const [email, setEmail] = useState("");
    const [role, setRole] =
        useState<CreateInvitationRequest["role"]>("DEVELOPER");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!email.trim()) {
            setError("Please enter an email address.");
            return;
        }

        try {
            setLoading(true);

            const invitation = await createInvitation(
                organizationId,
                token,
                {
                    email: email.trim(),
                    role,
                }
            );

            setSuccess("Invitation sent successfully.");

            onInvitationSent(invitation);

            setEmail("");
            setRole("DEVELOPER");

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to send invitation."
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="w-full max-w-xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

            <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                    Invite a team member
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Send an invitation to join your organization.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                    <label
                        htmlFor="invite-email"
                        className="mb-2 block text-sm font-medium text-gray-700"
                    >
                        Email address
                    </label>

                    <input
                        id="invite-email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="developer@example.com"
                        required
                        disabled={loading}
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                </div>

                <div>
                    <label
                        htmlFor="invite-role"
                        className="mb-2 block text-sm font-medium text-gray-700"
                    >
                        Organization role
                    </label>

                    <select
                        id="invite-role"
                        value={role}
                        onChange={(event) =>
                            setRole(
                                event.target.value as CreateInvitationRequest["role"]
                            )
                        }
                        disabled={loading}
                        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="ADMIN">Admin</option>
                        <option value="DEVOPS_ENGINEER">DevOps Engineer</option>
                        <option value="DEVELOPER">Developer</option>
                        <option value="VIEWER">Viewer</option>
                    </select>
                </div>

                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                        {success}
                    </div>
                )}

                <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading || !email.trim()}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Sending..." : "Send Invitation"}
                    </button>

                </div>

            </form>
        </div>
    );
}
