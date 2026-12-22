
package com.cloud_infrastucture.backend.auth.dto;

import com.cloud_infrastucture.backend.security.AuthenticatedUserPrincipal;

import java.util.List;
import java.util.UUID;

public record ProfileResponse(
        UUID userId,
        String email,
        String firstName,
        List<AuthenticatedUserPrincipal.OrganizationMembership> memberships
) {}
