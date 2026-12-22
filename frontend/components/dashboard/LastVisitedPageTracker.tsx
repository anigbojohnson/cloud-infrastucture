
"use client";

import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";

function TrackCurrentPage() {
    const pathname = usePathname();

    useEffect(() => {
        if (!pathname) return;

        const token = localStorage.getItem("accessToken");

        // Only save pages for authenticated users.
        if (!token) return;

        // Save the current dashboard page.
        localStorage.setItem("lastVisitedPage", pathname);

    }, [pathname]);

    return null;
}

export default function LastVisitedPageTracker() {
    return (
        <Suspense fallback={null}>
            <TrackCurrentPage />
        </Suspense>
    );
}
