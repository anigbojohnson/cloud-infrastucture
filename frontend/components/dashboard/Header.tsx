"use client";

import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { useUserProfile } from "@/context/UserProfileContext";

import { useState } from "react";
import { LogOut, ChevronDown } from "lucide-react";
import { logout } from "@/lib/auth/logout";


const pageTitles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/dashboard/members": "Team Members",
    "/dashboard/infrastructure": "Infrastructure",
    "/dashboard/resources": "Resources",
    "/dashboard/monitoring": "Monitoring",
};

export default function Header() {
    const pathname = usePathname();

    const pageTitle = pageTitles[pathname] ?? "Dashboard";

    const { profile, loading } = useUserProfile();

    const firstName = profile?.firstName ?? "User";

    const initials = profile?.firstName
        ? profile.firstName.charAt(0).toUpperCase()
        : "U";

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    return (
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
            {/* Page title and breadcrumb */}
            <div>
                <div className="mb-1 flex items-center gap-2 text-xs text-slate-400">
                    <span>Workspace</span>
                    <span>/</span>
                    <span className="text-slate-600">{pageTitle}</span>
                </div>

                <h1 className="text-xl font-bold text-slate-900">
                    {pageTitle}
                </h1>
            </div>

            {/* Notifications and user profile */}
            <div className="flex items-center gap-4">
                <button
                    type="button"
                    aria-label="Notifications"
                    className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                >
                    <Bell size={20} />

                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600" />
                </button>

                <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
                    <div className="hidden text-right sm:block">
                        <p className="text-sm font-semibold text-slate-800">
                            {loading ? "Loading..." : firstName}
                        </p>

                        <p className="text-xs text-slate-500">
                            {profile?.memberships?.[0]?.role ?? ""}
                        </p>
                    </div>
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                aria-label="Open account menu"
                                aria-expanded={isDropdownOpen}
                                className="flex items-center gap-3 rounded-lg p-1.5 hover:bg-slate-100"
                            >

                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                                    {initials}
                                </div>

                                <ChevronDown
                                    size={20}
                                    className={`text-slate-700 transition-transform ${
                                        isDropdownOpen ? "rotate-180" : ""
                                    }`}
                                />
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute right-0 z-50 mt-3 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsDropdownOpen(false);
                                            logout();
                                        }}
                                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                                    >
                                        <LogOut size={18} />
                                        Log out
                                    </button>
                                </div>
                            )}
                        </div>
                    
                </div>
            </div>
        </header>
    );
}
