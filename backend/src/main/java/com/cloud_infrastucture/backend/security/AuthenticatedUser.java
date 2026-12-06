
package com.cloud_infrastucture.backend.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.UUID;

public final class AuthenticatedUser {

    private AuthenticatedUser() {
    }

    public static AuthenticatedUserPrincipal getPrincipal() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal()
                        instanceof AuthenticatedUserPrincipal principal)) {

            throw new IllegalStateException(
                    "No authenticated user found"
            );
        }

        return principal;
    }

    public static UUID getUserId() {
        return getPrincipal().userId();
    }

    public static String getEmail() {
        return getPrincipal().email();
    }

    public static java.util.List<AuthenticatedUserPrincipal.OrganizationMembership>
            getMemberships() {
        return getPrincipal().memberships();
    }
}
