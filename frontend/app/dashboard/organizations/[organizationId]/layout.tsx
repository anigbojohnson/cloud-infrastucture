
import { ReactNode, Suspense } from "react";
import { OrganizationProvider } from "@/context/OrganizationContext";

interface OrganizationLayoutProps {
    children: ReactNode;
    params: Promise<{
        organizationId: string;
    }>;
}

async function OrganizationLayoutContent({
    children,
    params,
}: OrganizationLayoutProps) {

    const { organizationId } = await params;

    return (
        <OrganizationProvider organizationId={organizationId}>
            {children}
        </OrganizationProvider>
    );
}

export default function OrganizationLayout({
    children,
    params,
}: OrganizationLayoutProps) {

    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center">
                    <p className="text-slate-500">
                        Loading organization...
                    </p>
                </div>
            }
        >
            <OrganizationLayoutContent
                children={children}
                params={params}
            />
        </Suspense>
    );
}
