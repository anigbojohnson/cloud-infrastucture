
package com.cloud_infrastucture.backend.security;

import com.cloud_infrastucture.backend.organization.OrganizationRole;

import java.util.List;
import java.util.UUID;

public record AuthenticatedUserPrincipal(
        UUID userId,
        String email,
        String firstName,
        List<OrganizationMembership> memberships
) {

    public record OrganizationMembership(
            UUID organizationId,
            String organizationName,
            String organizationSlug,
            OrganizationRole role
    ) {}
}
