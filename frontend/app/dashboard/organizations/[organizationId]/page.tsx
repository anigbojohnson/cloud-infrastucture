
"use client";

import {
    Building2,
    Hash,
    ShieldCheck,
    Users,
} from "lucide-react";

import { useOrganization } from "@/context/OrganizationContext";

export default function OrganizationDashboardPage() {

    const {
        organization,
        loading,
        error,
    } = useOrganization();

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <p className="text-sm text-slate-500">
                    Loading organization details...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <p className="text-sm text-red-600">
                    {error}
                </p>
            </div>
        );
    }

    if (!organization) {
        return null;
    }

    const details = [
        {
            label: "Organization name",
            value: organization.name,
            icon: Building2,
        },
        {
            label: "Organization slug",
            value: organization.slug,
            icon: Hash,
        },
        {
            label: "Your role",
            value: organization.role.replaceAll("_", " "),
            icon: ShieldCheck,
        },
        {
            label: "Organization ID",
            value: organization.organizationId,
            icon: Users,
        },
    ];

    return (
        <div className="space-y-8">

            {/* Page heading */}
            <div>
                <p className="text-sm text-slate-400">
                    Organization Overview
                </p>

                <h1 className="mt-2 text-3xl font-bold text-slate-900">
                    {organization.name}
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Welcome to your organization dashboard.
                    Here you can view your organization's information.
                </p>
            </div>

            {/* Organization information */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

                {details.map((detail) => {
                    const Icon = detail.icon;

                    return (
                        <div
                            key={detail.label}
                            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                        >
                            <div className="flex items-center gap-3">

                                <div className="rounded-lg bg-blue-50 p-3">
                                    <Icon className="h-5 w-5 text-blue-600" />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-sm text-slate-500">
                                        {detail.label}
                                    </p>

                                    <p className="mt-1 break-all font-semibold text-slate-900">
                                        {detail.value}
                                    </p>
                                </div>

                            </div>
                        </div>
                    );
                })}

            </div>

        </div>
    );
}
