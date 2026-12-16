
package com.cloud_infrastucture.backend.invitation.dto;

import com.cloud_infrastucture.backend.organization.OrganizationRole;

public record CreateInvitationRequest(
        String email,
        OrganizationRole role
) {
}
