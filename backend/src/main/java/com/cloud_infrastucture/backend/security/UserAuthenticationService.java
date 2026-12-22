
package com.cloud_infrastucture.backend.security;

import com.cloud_infrastucture.backend.organization.OrganizationMember;
import com.cloud_infrastucture.backend.organization.OrganizationMemberRepository;
import com.cloud_infrastucture.backend.user.User;
import com.cloud_infrastucture.backend.user.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class UserAuthenticationService {

    private final UserRepository userRepository;
    private final OrganizationMemberRepository organizationMemberRepository;

    public UserAuthenticationService(
            UserRepository userRepository,
            OrganizationMemberRepository organizationMemberRepository) {

        this.userRepository = userRepository;
        this.organizationMemberRepository = organizationMemberRepository;
    }

    @Transactional(readOnly = true)
    public AuthenticatedUserPrincipal loadUser(UUID userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalStateException("Authenticated user not found")
                );

        List<AuthenticatedUserPrincipal.OrganizationMembership> memberships =
                organizationMemberRepository.findByUser_Id(userId)
                        .stream()
                        .map(this::toMembership)
                        .toList();

        return new AuthenticatedUserPrincipal(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                memberships
        );
    }

    private AuthenticatedUserPrincipal.OrganizationMembership toMembership(
            OrganizationMember member) {

        return new AuthenticatedUserPrincipal.OrganizationMembership(
                member.getOrganization().getId(),
                member.getOrganization().getName(),
                member.getOrganization().getSlug(),
                member.getRole()
        );
    }
}
