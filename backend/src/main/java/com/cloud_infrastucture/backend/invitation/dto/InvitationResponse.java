
package com.cloud_infrastucture.backend.invitation.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import com.cloud_infrastucture.backend.organization.OrganizationRole;
import com.cloud_infrastucture.backend.invitation.InvitationStatus;
import com.cloud_infrastucture.backend.invitation.dto.InvitationResponse;

public record InvitationResponse(
        UUID invitationId,
        String email,
        OrganizationRole role,
        InvitationStatus status,
        LocalDateTime expiresAt,
        LocalDateTime createdAt
) {}
