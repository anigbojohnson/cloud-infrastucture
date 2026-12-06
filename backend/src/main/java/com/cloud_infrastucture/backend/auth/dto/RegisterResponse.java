
package com.cloud_infrastucture.backend.auth.dto;

import java.util.UUID;

public record RegisterResponse(
    UUID userId,
    String firstName,
    String lastName,
    String email,
    UUID organizationId,
    String organizationName,
    String organizationRole,
    String message
) {}
