
"use client";

import { useEffect, useState } from "react";
import {
    getUserProfile,
    OrganizationMembership,
} from "@/lib/api/profile";

export default function OrganizationSwitcher() {
    const [organizations, setOrganizations] = useState<
        OrganizationMembership[]
    >([]);

    const [selectedOrganizationId, setSelectedOrganizationId] =
        useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadOrganizations() {
            try {
                const token = localStorage.getItem("accessToken");

                if (!token) {
                    throw new Error("Your session has expired. Please log in again.");
                }

                const profile = await getUserProfile(token);

                setOrganizations(profile.memberships);

                if (profile.memberships.length === 0) {
                    setError("You do not belong to an organisation yet.");
                    return;
                }

                const savedOrganizationId = localStorage.getItem(
                    "selectedOrganizationId"
                );

                const savedOrganization = profile.memberships.find(
                    (organization) =>
                        organization.organizationId === savedOrganizationId
                );

                const initialOrganization =
                    savedOrganization ?? profile.memberships[0];

                setSelectedOrganizationId(
                    initialOrganization.organizationId
                );

                localStorage.setItem(
                    "selectedOrganizationId",
                    initialOrganization.organizationId
                );

            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load your organisations."
                );
            } finally {
                setLoading(false);
            }
        }

        loadOrganizations();
    }, []);

    function handleOrganizationChange(organizationId: string) {
        setSelectedOrganizationId(organizationId);

        localStorage.setItem(
            "selectedOrganizationId",
            organizationId
        );
    }

    if (loading) {
        return (
            <p className="text-sm text-slate-400">
                Loading organisations...
            </p>
        );
    }

    if (error) {
        return (
            <p className="text-sm text-red-500">
                {error}
            </p>
        );
    }

    const selectedOrganization = organizations.find(
        (organization) =>
            organization.organizationId === selectedOrganizationId
    );

    return (
        <div className="w-full">
            <label
                htmlFor="organization"
                className="mb-2 block text-xs font-medium text-slate-400"
            >
                Select organisation
            </label>

            <select
                id="organization"
                value={selectedOrganizationId}
                onChange={(event) =>
                    handleOrganizationChange(event.target.value)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-sm text-white outline-none focus:border-blue-500"
            >
                {organizations.map((organization) => (
                    <option
                        key={organization.organizationId}
                        value={organization.organizationId}
                    >
                        {organization.organizationName} ({organization.role})
                    </option>
                ))}
            </select>

            {selectedOrganization && (
                <p className="mt-2 text-xs text-slate-400">
                    Your role: {selectedOrganization.role}
                </p>
            )}
        </div>
    );
}
