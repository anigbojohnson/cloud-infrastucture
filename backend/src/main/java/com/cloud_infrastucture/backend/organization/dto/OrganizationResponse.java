
package com.cloud_infrastucture.backend.organization.dto;

import java.util.UUID;

import com.cloud_infrastucture.backend.organization.OrganizationRole;

public record OrganizationResponse(
    UUID organizationId,
    String name,
    String slug,
    OrganizationRole role
) {
}
