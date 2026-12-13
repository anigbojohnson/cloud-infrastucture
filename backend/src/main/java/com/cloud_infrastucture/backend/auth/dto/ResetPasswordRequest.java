package com.cloud_infrastucture.backend.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;


public record ResetPasswordRequest(

    @NotBlank(message = "Reset token is required")
    String token,
 

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters")
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s])\\S+$",
        message = "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character, with no spaces"
    )
    String newPassword

) {
}