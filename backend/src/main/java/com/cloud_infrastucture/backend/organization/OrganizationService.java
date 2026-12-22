
package com.cloud_infrastucture.backend.organization;

import com.cloud_infrastucture.backend.user.User;
import com.cloud_infrastucture.backend.user.UserRepository;
import com.cloud_infrastucture.backend.security.AuthenticatedUserPrincipal;
import com.cloud_infrastucture.backend.organization.dto.CreateOrganizationRequest;
import com.cloud_infrastucture.backend.organization.dto.OrganizationResponse;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
public class OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final OrganizationMemberRepository memberRepository;
    private final UserRepository userRepository;

    public OrganizationService(
            OrganizationRepository organizationRepository,
            OrganizationMemberRepository memberRepository,
            UserRepository userRepository) {

        this.organizationRepository = organizationRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public OrganizationResponse createOrganization(
            CreateOrganizationRequest request,
            Authentication authentication) {

        if (request == null || request.name() == null
                || request.name().isBlank()) {
            throw new IllegalArgumentException(
                    "Organization name is required."
            );
        }

        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal()
                        instanceof AuthenticatedUserPrincipal principal)) {
            throw new IllegalArgumentException(
                    "Authenticated user is required."
            );
        }

        User user = userRepository.findById(principal.userId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Authenticated user was not found."
                        )
                );

        String name = request.name().trim();

        String baseSlug = name.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");

        if (baseSlug.isBlank()) {
            throw new IllegalArgumentException(
                    "Organization name must contain letters or numbers."
            );
        }

        String slug = baseSlug;
        int counter = 2;

        while (organizationRepository.existsBySlug(slug)) {
            String suffix = "-" + counter++;
            int maxBaseLength = 100 - suffix.length();

            slug = baseSlug.substring(
                    0, Math.min(baseSlug.length(), maxBaseLength)
            ) + suffix;
        }

        Organization organization = new Organization();
        organization.setName(name);
        organization.setSlug(slug);

        organization = organizationRepository.save(organization);

        OrganizationMember membership = new OrganizationMember();
        membership.setUser(user);
        membership.setOrganization(organization);
        membership.setRole(OrganizationRole.OWNER);

        memberRepository.save(membership);

        return new OrganizationResponse(
                organization.getId(),
                organization.getName(),
                organization.getSlug(),
                membership.getRole()
        );
    }

    @Transactional(readOnly = true)
    public OrganizationResponse getOrganization(
            java.util.UUID organizationId,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal()
                        instanceof AuthenticatedUserPrincipal principal)) {

            throw new IllegalArgumentException(
                    "Authenticated user is required."
            );
        }

        OrganizationMember membership =
                memberRepository.findByUser_IdAndOrganization_Id(
                        principal.userId(),
                        organizationId
                ).orElseThrow(() ->
                        new IllegalArgumentException(
                                "Organization not found or you do not have access."
                        )
                );

        Organization organization = membership.getOrganization();

        return new OrganizationResponse(
                organization.getId(),
                organization.getName(),
                organization.getSlug(),
                membership.getRole()
        );
    }
}
