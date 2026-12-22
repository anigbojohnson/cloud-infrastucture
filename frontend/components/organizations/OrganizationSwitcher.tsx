
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import {
    getUserProfile,
    type OrganizationMembership,
} from "@/lib/api/profile";

export default function OrganizationSwitcher() {
    const router = useRouter();
    const pathname = usePathname();

    const [organizations, setOrganizations] = useState<
        OrganizationMembership[]
    >([]);

    const [selectedOrganizationId, setSelectedOrganizationId] =
        useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadOrganizations() {
            try {
                const token = localStorage.getItem("accessToken");

                if (!token) {
                    router.replace("/login");
                    return;
                }

                const profile = await getUserProfile(token);

                if (!active) return;

                setOrganizations(profile.memberships);

                if (profile.memberships.length === 0) {
                    setSelectedOrganizationId("");
                    localStorage.removeItem("selectedOrganizationId");
                    setError("You do not belong to an organisation yet.");
                    return;
                }

                const organizationMatch = pathname.match(
                    /^\/dashboard\/organizations\/([^/]+)/
                );

                const urlOrganizationId = organizationMatch?.[1];

                const urlOrganization = profile.memberships.find(
                    organization =>
                        organization.organizationId === urlOrganizationId
                );

                const savedOrganizationId = localStorage.getItem(
                    "selectedOrganizationId"
                );

                const savedOrganization = profile.memberships.find(
                    organization =>
                        organization.organizationId === savedOrganizationId
                );

                // The URL takes priority over the saved organization.
                const activeOrganization =
                    urlOrganization ?? savedOrganization;

                if (activeOrganization) {
                    setSelectedOrganizationId(
                        activeOrganization.organizationId
                    );

                    localStorage.setItem(
                        "selectedOrganizationId",
                        activeOrganization.organizationId
                    );
                } else {
                    // No organization has been selected yet.
                    setSelectedOrganizationId("");
                    localStorage.removeItem("selectedOrganizationId");
                }

                setError("");
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load your organisations."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadOrganizations();

        return () => {
            active = false;
        };
    }, [pathname, router]);

    function handleOrganizationChange(organizationId: string) {
        setSelectedOrganizationId(organizationId);

        localStorage.setItem(
            "selectedOrganizationId",
            organizationId
        );

        router.push(
            `/dashboard/organizations/${organizationId}`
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
                <option value="" disabled>
                    Choose an organisation
                </option>

                {organizations.map((organization) => (
                    <option
                        key={organization.organizationId}
                        value={organization.organizationId}
                    >
                        {organization.organizationName} ({organization.role})
                    </option>
                ))}
            </select>
        </div>
    );
}
