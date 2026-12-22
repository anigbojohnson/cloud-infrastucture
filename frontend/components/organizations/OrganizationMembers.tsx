
"use client";

import { useCallback, useEffect, useState } from "react";

import InviteMemberForm from "./InviteMemberForm";

import {
    getInvitations,
    revokeInvitation,
    type Invitation,
} from "@/lib/api/invitations";

interface OrganizationMembersProps {
    organizationId: string;
    token: string;
    currentUserRole: "OWNER" | "ADMIN" | "DEVOPS_ENGINEER" | "DEVELOPER" | "VIEWER";
}

export default function OrganizationMembers({
    organizationId,
    token,
    currentUserRole,
}: OrganizationMembersProps) {

    const [invitations, setInvitations] = useState<Invitation[]>([]);
    const [showInviteForm, setShowInviteForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [revokingId, setRevokingId] = useState<string | null>(null);

    const canManageInvitations =
        currentUserRole === "OWNER" || currentUserRole === "ADMIN";

    const loadInvitations = useCallback(async () => {
        try {
            setError("");

            const data = await getInvitations(organizationId, token);

            setInvitations(data);

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load invitations."
            );
        } finally {
            setLoading(false);
        }
    }, [organizationId, token]);

    useEffect(() => {
        loadInvitations();
    }, [loadInvitations]);

    async function handleRevoke(invitationId: string) {

        const confirmed = window.confirm(
            "Are you sure you want to revoke this invitation?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setRevokingId(invitationId);

            await revokeInvitation(
                organizationId,
                invitationId,
                token
            );

            await loadInvitations();

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to revoke invitation."
            );
        } finally {
            setRevokingId(null);
        }
    }

    function handleInvitationSent(invitation: Invitation) {
        setInvitations((previous) => [
            invitation,
            ...previous,
        ]);

        setShowInviteForm(false);
    }

    if (!canManageInvitations) {
        return (
            <div className="rounded-lg border border-gray-200 bg-white p-6">
                <p className="text-sm text-gray-600">
                    You do not have permission to manage organization invitations.
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-5xl space-y-6">

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">
                        Organization Members
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage invitations sent to people joining your organization.
                    </p>
                </div>

                {!showInviteForm && (
                    <button
                        onClick={() => setShowInviteForm(true)}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        Add Member
                    </button>
                )}
            </div>

            {showInviteForm && (
                <div className="w-full">
                    <InviteMemberForm
                        organizationId={organizationId}
                        token={token}
                        onInvitationSent={handleInvitationSent}
                        onCancel={() => setShowInviteForm(false)}
                    />
                </div>
            )}

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="w-full overflow-x-auto rounded-xl border border-gray-200 bg-white">

                <div className="border-b border-gray-200 px-6 py-4">
                    <h2 className="font-semibold text-gray-900">
                        Invitations
                    </h2>
                </div>

                {loading ? (
                    <p className="p-6 text-sm text-gray-500">
                        Loading invitations...
                    </p>
                ) : invitations.length === 0 ? (
                    <p className="p-6 text-sm text-gray-500">
                        No invitations have been sent yet.
                    </p>
                ) : (
                    <table className="w-full text-left text-sm">

                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="px-6 py-3 font-medium">Email</th>
                                <th className="px-6 py-3 font-medium">Role</th>
                                <th className="px-6 py-3 font-medium">Status</th>
                                <th className="px-6 py-3 font-medium">Expires</th>
                                <th className="px-6 py-3 font-medium">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">

                            {invitations.map((invitation) => (
                                <tr key={invitation.invitationId}>

                                    <td className="px-6 py-4 text-gray-900">
                                        {invitation.email}
                                    </td>

                                    <td className="px-6 py-4 text-gray-600">
                                        {invitation.role.replaceAll("_", " ")}
                                    </td>

                                    <td className="px-6 py-4">
                                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                                            {invitation.status}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4 text-gray-600">
                                        {new Date(invitation.expiresAt).toLocaleString()}
                                    </td>

                                    <td className="px-6 py-4">
                                        {invitation.status === "PENDING" && (
                                            <button
                                                onClick={() =>
                                                    handleRevoke(invitation.invitationId)
                                                }
                                                disabled={revokingId === invitation.invitationId}
                                                className="font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                                            >
                                                {revokingId === invitation.invitationId
                                                    ? "Revoking..."
                                                    : "Revoke"}
                                            </button>
                                        )}
                                    </td>

                                </tr>
                            ))}

                        </tbody>
                    </table>
                )}

            </div>

        </div>
    );
}
