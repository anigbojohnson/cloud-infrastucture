
package com.cloud_infrastucture.backend.auth.dto;

import java.util.UUID;

public record LoginResponse(
    UUID userId,
    String email,
    String accessToken,
    String tokenType,
    long expiresIn
) {}
