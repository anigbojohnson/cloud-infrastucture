import { apiRequest } from "./apiRequest";

const API_BASE_URL = "http://localhost:8080/api/v1";

export interface Organization {
    organizationId: string;
    name: string;
    slug: string;
    role: "OWNER" | "ADMIN" | "DEVOPS_ENGINEER" | "DEVELOPER" | "VIEWER";
}

export async function getOrganization(
    organizationId: string
): Promise<Organization> {

    const response = await apiRequest(
        `${API_BASE_URL}/organizations/${organizationId}`,
        {
            method: "GET",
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