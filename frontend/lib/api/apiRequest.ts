export async function apiRequest(
    url: string,
    options: RequestInit = {}
): Promise<Response> {

    const token = localStorage.getItem("accessToken");

    if (!token) {
        window.location.href = "/login";
        throw new Error("Your session has expired. Please log in again.");
    }

    const response = await fetch(url, {
        ...options,
        headers: {
            ...options.headers,
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        cache: "no-store",
    });

    if (response.status === 401) {
        // Remove the expired authentication token.
        localStorage.removeItem("accessToken");

        // Preserve the last visited page.
        window.location.href = "/login";

        throw new Error("Your session has expired. Please log in again.");
    }

    return response;
}