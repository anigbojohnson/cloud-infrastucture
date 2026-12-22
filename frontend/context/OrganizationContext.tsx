
"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import {
    getOrganization,
    type Organization,
} from "@/lib/api/organizations";

interface OrganizationContextType {
    organization: Organization | null;
    token: string | null;
    loading: boolean;
    error: string;
}

interface OrganizationProviderProps {
    children: ReactNode;
    organizationId: string;
}

const OrganizationContext = createContext<
    OrganizationContextType | undefined
>(undefined);

export function OrganizationProvider({
    children,
    organizationId,
}: OrganizationProviderProps) {

    const router = useRouter();

    const [organization, setOrganization] =
        useState<Organization | null>(null);

    const [token, setToken] = useState<string | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadOrganization() {
            setLoading(true);
            setError("");
            setOrganization(null);

            try {
                const accessToken = localStorage.getItem("accessToken");

                if (!accessToken) {
                    router.replace("/login");
                    return;
                }

                if (active) {
                    setToken(accessToken);
                }

                const organizationDetails = await getOrganization(
                    organizationId,
                    accessToken
                );

                if (active) {
                    setOrganization(organizationDetails);
                }

            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load organization details."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadOrganization();

        return () => {
            active = false;
        };

    }, [organizationId, router]);

    return (
        <OrganizationContext.Provider
            value={{
                organization,
                token,
                loading,
                error,
            }}
        >
            {children}
        </OrganizationContext.Provider>
    );
}

export function useOrganization() {
    const context = useContext(OrganizationContext);

    if (!context) {
        throw new Error(
            "useOrganization must be used within OrganizationProvider"
        );
    }

    return context;
}
