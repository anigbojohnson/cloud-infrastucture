
const API_BASE_URL = "http://localhost:8080/api/v1";

export interface Invitation {
    invitationId: string;
    email: string;
    role: "ADMIN" | "DEVOPS_ENGINEER" | "DEVELOPER" | "VIEWER";
    status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
    expiresAt: string;
    createdAt: string;
}

export interface CreateInvitationRequest {
    email: string;
    role: Invitation["role"];
}


export async function acceptInvitation(
    token: string,
    accessToken: string
): Promise<void> {
    const response = await fetch(
        `${API_BASE_URL}/invitations/accept`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ token }),
        }
    );

    if (!response.ok) {
        const responseText = await response.text();

        let message = "Unable to accept this invitation.";

        try {
            const data = JSON.parse(responseText);
            message = data.message || message;
        } catch {
            if (responseText) {
                message = responseText;
            }
        }

        throw new Error(message);
    }
}

export async function getInvitations(
    organizationId: string,
    token: string
): Promise<Invitation[]> {

    const response = await fetch(
        `${API_BASE_URL}/organizations/${organizationId}/invitations`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const responseText = await response.text();

    if (!response.ok) {
        let message = "Unable to retrieve invitations.";

        try {
            const errorData = JSON.parse(responseText);
            message = errorData.message || message;
        } catch {
            // Keep the default error message.
        }

        throw new Error(message);
    }

    return responseText ? JSON.parse(responseText) : [];
}

export async function createInvitation(
    organizationId: string,
    token: string,
    request: CreateInvitationRequest
): Promise<Invitation> {

    const response = await fetch(
        `${API_BASE_URL}/organizations/${organizationId}/invitations`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(request),
        }
    );

    const responseText = await response.text();

    if (!response.ok) {
        let message = "Unable to send invitation.";

        try {
            const errorData = JSON.parse(responseText);
            message = errorData.message || message;
        } catch {
            // Keep the default error message.
        }

        throw new Error(message);
    }

    return JSON.parse(responseText);
}

export async function revokeInvitation(
    organizationId: string,
    invitationId: string,
    token: string
): Promise<void> {

    const response = await fetch(
        `${API_BASE_URL}/organizations/${organizationId}/invitations/${invitationId}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    if (!response.ok) {
        const responseText = await response.text();

        let message = "Unable to revoke invitation.";

        try {
            const errorData = JSON.parse(responseText);
            message = errorData.message || message;
        } catch {
            // Keep the default error message.
        }

        throw new Error(message);
    }
}
