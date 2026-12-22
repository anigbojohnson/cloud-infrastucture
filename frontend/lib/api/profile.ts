
const API_BASE_URL = "http://localhost:8080/api/v1";

// Represents one organisation the authenticated user belongs to.
export interface OrganizationMembership {
    organizationId: string;
    organizationName: string;
    organizationSlug: string;
    role: "OWNER" | "ADMIN" | "DEVOPS_ENGINEER" | "DEVELOPER" | "VIEWER";
}

// Represents the response from GET /api/v1/auth/me.
export interface UserProfile {
    userId: string;
    firstName: string;
    email: string;
    memberships: OrganizationMembership[];
}

// Retrieves the authenticated user's profile.
export async function getUserProfile(
    token: string
): Promise<UserProfile> {

    const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        cache: "no-store",
    });

    const responseText = await response.text();

    let data: UserProfile & { message?: string };

    try {
        data = JSON.parse(responseText);
    } catch {
        throw new Error(
            "Unable to read the server response. Please try again."
        );
    }

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to retrieve your profile."
        );
    }

    return data;
}
