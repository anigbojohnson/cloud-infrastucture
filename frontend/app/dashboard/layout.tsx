import { Suspense } from "react";

import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import Footer from "@/components/dashboard/Footer";
import { UserProfileProvider } from "@/context/UserProfileContext";
import LastVisitedPageTracker from "@/components/dashboard/LastVisitedPageTracker";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export default function DashboardLayout({
    children,
}: DashboardLayoutProps) {
    return (
        <UserProfileProvider>
            <LastVisitedPageTracker />
            <main className="min-h-screen bg-slate-50">
                <Suspense
                    fallback={
                        <div className="fixed inset-y-0 left-0 w-64 bg-slate-900">
                            <p className="p-5 text-sm text-slate-400">
                                Loading sidebar...
                            </p>
                        </div>
                    }
                    >
                    <Sidebar />
                </Suspense>

                <section className="flex min-h-screen min-w-0 flex-col md:ml-64">
                    <Suspense
                            fallback={
                                <header className="h-16 border-b border-slate-200 bg-white" />
                            }
                        >
                           <Header />
                    </Suspense>

                    <div className="mx-auto w-full max-w-7xl flex-1 p-5 sm:p-8">
                        {children}
                    </div>

                    <Footer />
                </section>
            </main>
        </UserProfileProvider>
    );
}
