
const API_BASE_URL = "http://localhost:8080/api/v1";

// Represents the details of an organization.
export interface Organization {
    organizationId: string;
    name: string;
    slug: string;
    role: "OWNER" | "ADMIN" | "DEVOPS_ENGINEER" | "DEVELOPER" | "VIEWER";
}

// Retrieves a specific organization.
export async function getOrganization(
    organizationId: string,
    token: string
): Promise<Organization> {

    const response = await fetch(
        `${API_BASE_URL}/organizations/${organizationId}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            cache: "no-store",
        }
    );

    const responseText = await response.text();

    let data: Organization & { message?: string };

    try {
        data = JSON.parse(responseText);
    } catch {
        throw new Error(
            "Unable to read the server response. Please try again."
        );
    }

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to retrieve organization details."
        );
    }

    return data;
}
