
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import OrganizationSwitcher from "@/components/organizations/OrganizationSwitcher";

import {
    Cloud,
    Boxes,
    Gauge,
    LayoutDashboard,
    Settings,
    LockKeyhole,
    LogOut,
    LifeBuoy,
    Users,
} from "lucide-react";


export default function Sidebar() {
    const pathname = usePathname();

    const organizationMatch = pathname.match(
        /^\/dashboard\/organizations\/([^/]+)/
    );

    const organizationId = organizationMatch?.[1];

    const organizationBaseUrl = organizationId
        ? `/dashboard/organizations/${organizationId}`
        : "/dashboard";

    const navigation = [
        {
            label: "Overview",
            icon: LayoutDashboard,
            href: organizationBaseUrl,
            disabled: false,
        },
        {
            label: "Infrastructure",
            icon: Cloud,
            href: `${organizationBaseUrl}/infrastructure`,
            disabled: !organizationId,
        },
        {
            label: "Resources",
            icon: Boxes,
            href: `${organizationBaseUrl}/resources`,
            disabled: !organizationId,
        },
        {
            label: "Monitoring",
            icon: Gauge,
            href: `${organizationBaseUrl}/monitoring`,
            disabled: !organizationId,
        },
        {
            label: "Team members",
            icon: Users,
            href: `${organizationBaseUrl}/members`,
            disabled: !organizationId,
        },
    ];

    return (
        <aside className="dashboard-sidebar sidebar fixed inset-y-0 left-0 z-20 flex w-64 flex-col text-white">

            {/* Logo */}
            <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
                <div className="rounded-xl bg-blue-600 p-2">
                    <Cloud size={23} />
                </div>

                <span className="text-xl font-bold">
                    Cloud<span className="text-blue-400">Ops</span>
                </span>
            </div>

            {/* Organization switcher */}
            <div className="px-5 py-6">
                <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    Workspace
                </p>

                <OrganizationSwitcher />
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 px-4">
                <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    Platform
                </p>

                {navigation.map((item) => {
                    const Icon = item.icon;

                    const isActive =
                        pathname === item.href ||
                        (item.label !== "Overview" &&
                            pathname.startsWith(`${item.href}/`));

                    return (
                        <Link
                            key={item.label}
                            href={item.disabled ? "/dashboard" : item.href}
                            aria-disabled={item.disabled}
                            tabIndex={item.disabled ? -1 : 0}
                            onClick={(event) => {
                                if (item.disabled) {
                                    event.preventDefault();
                                }
                            }}
                            className={`sidebar-link ${
                                item.disabled
                                    ? "cursor-not-allowed opacity-40"
                                    : isActive
                                        ? "active"
                                        : ""
                            }`}
                        >
                            <Icon size={18} />
                            {item.label}
                        </Link>
                    );
                })}

                <p className="mb-3 mt-8 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    Management
                </p>

                <Link href="/dashboard" className="sidebar-link">
                    <Settings size={18} />
                    Settings
                </Link>

                <Link href="/dashboard" className="sidebar-link">
                    <LockKeyhole size={18} />
                    Access control
                </Link>
            </nav>

            {/* Sidebar footer */}
            <div className="border-t border-slate-800 p-4">
                <Link href="/login" className="sidebar-link">
                    <LogOut size={18} />
                    Sign out
                </Link>

                <div className="mt-3 flex items-center gap-2 px-3 text-xs text-slate-500">
                    <LifeBuoy size={15} />
                    CloudOps Platform
                </div>
            </div>

        </aside>
    );
}
