
"use client";

import { useOrganization } from "@/context/OrganizationContext";

import OrganizationMembers from "@/components/organizations/OrganizationMembers";

export default function TeamMembersPage() {

    const {
        organization,
        token,
        loading,
        error,
    } = useOrganization();

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <p className="text-slate-500">
                    Loading organization...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <p className="text-red-500">{error}</p>
            </div>
        );
    }

    if (!organization || !token) {
        return null;
    }

    return (
        <div className="space-y-8">

            {/* Page heading */}
            <div>
                <p className="text-sm text-slate-400">
                    {organization.name} / Team Members
                </p>

                <h1 className="mt-2 text-2xl font-bold text-slate-900">
                    Team Members
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Manage invitations and members of {organization.name}.
                </p>
            </div>

            {/* Organization members */}
            <OrganizationMembers
                organizationId={organization.organizationId}
                token={token}
                currentUserRole={organization.role}
            />

        </div>
    );
}
