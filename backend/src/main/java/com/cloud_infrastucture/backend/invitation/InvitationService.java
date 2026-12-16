
package com.cloud_infrastucture.backend.invitation;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

import com.cloud_infrastucture.backend.auth.EmailService;
import com.cloud_infrastucture.backend.exception.EmailSendingException;
import com.cloud_infrastucture.backend.organization.Organization;
import com.cloud_infrastucture.backend.organization.OrganizationMember;
import com.cloud_infrastucture.backend.organization.OrganizationMemberRepository;
import com.cloud_infrastucture.backend.organization.OrganizationRepository;
import com.cloud_infrastucture.backend.organization.OrganizationRole;
import com.cloud_infrastucture.backend.invitation.dto.CreateInvitationRequest;
import com.cloud_infrastucture.backend.security.AuthenticatedUserPrincipal;
import com.cloud_infrastucture.backend.user.User;
import com.cloud_infrastucture.backend.user.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cloud_infrastucture.backend.invitation.dto.AcceptInvitationRequest;
import java.util.List;
import com.cloud_infrastucture.backend.invitation.dto.InvitationResponse;
import com.cloud_infrastucture.backend.exception.ExpiredInvitationException;

@Service
public class InvitationService {

    private final InvitationRepository invitationRepository;
    private final OrganizationRepository organizationRepository;
    private final OrganizationMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    public InvitationService(
            InvitationRepository invitationRepository,
            OrganizationRepository organizationRepository,
            OrganizationMemberRepository memberRepository,
            UserRepository userRepository,
            EmailService emailService) {

        this.invitationRepository = invitationRepository;
        this.organizationRepository = organizationRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @Transactional
    public Invitation createInvitation(
            UUID organizationId,
            CreateInvitationRequest request,
            Authentication authentication) {

        // 1. Validate the request.
        if (request == null
                || request.email() == null
                || request.email().isBlank()
                || request.role() == null) {

            throw new IllegalArgumentException(
                    "Email address and role are required."
            );
        }

        String email = request.email().trim().toLowerCase();

        if (!email.matches("^[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}$"
                .toUpperCase())) {

            throw new IllegalArgumentException(
                    "Please provide a valid email address."
            );
        }

        if (request.role() == OrganizationRole.OWNER) {
            throw new IllegalArgumentException(
                    "The OWNER role cannot be assigned through an invitation."
            );
        }

        // 2. Identify the authenticated user.
        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal()
                        instanceof AuthenticatedUserPrincipal principal)) {

            throw new IllegalArgumentException(
                    "Authenticated user is required."
            );
        }

        User inviter = userRepository.findById(principal.userId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Authenticated user was not found."
                ));

        // 3. Find the organisation.
        Organization organization = organizationRepository
                .findById(organizationId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Organization was not found."
                ));

        // 4. Confirm that the inviter belongs to this organisation.
        OrganizationMember inviterMembership = memberRepository
                .findByUser_IdAndOrganization_Id(
                        inviter.getId(),
                        organizationId
                )
                .orElseThrow(() -> new IllegalArgumentException(
                        "You are not a member of this organization."
                ));

        // 5. Only OWNER and ADMIN can invite members.
        OrganizationRole inviterRole = inviterMembership.getRole();

        if (inviterRole != OrganizationRole.OWNER
                && inviterRole != OrganizationRole.ADMIN) {

            throw new IllegalArgumentException(
                    "You do not have permission to invite members."
            );
        }

        // 6. Prevent inviting an existing member.
        var existingUser = userRepository.findByEmailIgnoreCase(email);

        if (existingUser.isPresent()
                && memberRepository.existsByUser_IdAndOrganization_Id(
                        existingUser.get().getId(),
                        organizationId)) {

            throw new IllegalArgumentException(
                    "This user is already a member of the organization."
            );
        }

        // 7. Prevent duplicate pending invitations.
        boolean invitationExists = invitationRepository
                .existsByOrganization_IdAndEmailIgnoreCaseAndStatus(
                        organizationId,
                        email,
                        InvitationStatus.PENDING
                );

        if (invitationExists) {
            throw new IllegalArgumentException(
                    "A pending invitation already exists for this email."
            );
        }

        // 8. Generate a secure random invitation token.
        byte[] tokenBytes = new byte[32];
        secureRandom.nextBytes(tokenBytes);

        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(tokenBytes);

        // 9. Hash the token before storing it.
        String tokenHash = hashToken(rawToken);

        // 10. Create the invitation.
        Invitation invitation = new Invitation();

        invitation.setOrganization(organization);
        invitation.setInvitedBy(inviter);
        invitation.setEmail(email);
        invitation.setRole(request.role());
        invitation.setTokenHash(tokenHash);
        invitation.setStatus(InvitationStatus.PENDING);
        invitation.setExpiresAt(LocalDateTime.now().plusHours(48));

        invitation = invitationRepository.save(invitation);

        // 11. Send the invitation email.
        emailService.sendInvitationEmail(
                email,
                rawToken,
                organization.getName(),
                request.role().name()
        );

        return invitation;
    }

    private String hashToken(String rawToken) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hashedBytes = digest.digest(
                    rawToken.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hashedBytes);

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Unable to generate invitation token hash.",
                    exception
            );
        }
    }


    @Transactional(noRollbackFor = ExpiredInvitationException.class)
    public void acceptInvitation(
            AcceptInvitationRequest request,
            Authentication authentication
    ) {

        // 1. Validate the invitation token.
        if (request == null
                || request.token() == null
                || request.token().isBlank()) {

            throw new IllegalArgumentException(
                    "Invitation token is required."
            );
        }

        // 2. Confirm that the recipient is authenticated.
        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal()
                instanceof AuthenticatedUserPrincipal principal)) {

            throw new IllegalArgumentException(
                    "You must log in before accepting an invitation."
            );
        }

        // 3. Find the recipient using their authenticated identity.
        User recipient = userRepository.findById(principal.userId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "User account was not found."
                ));

        // 4. Require a verified email address.
        if (!recipient.isEmailVerified()) {
            throw new IllegalArgumentException(
                    "Please verify your email address before accepting an invitation."
            );
        }

        // 5. Hash the token received from the frontend.
        String tokenHash = hashToken(request.token());

        // 6. Find the invitation using the token hash.
        Invitation invitation = invitationRepository
                .findByTokenHashForUpdate(tokenHash)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invitation is invalid."
                ));

        // 7. Check the invitation status.
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalArgumentException(
                    "This invitation is no longer available."
            );
        }

        // 8. Check whether the invitation has expired.
        if (!invitation.getExpiresAt().isAfter(LocalDateTime.now())) {

            invitation.setStatus(InvitationStatus.EXPIRED);
            invitationRepository.save(invitation);

            throw new ExpiredInvitationException(
                    "This invitation has expired."
            );
        }

        // 9. Ensure the logged-in user's email matches the invitation.
        if (!recipient.getEmail().equalsIgnoreCase(invitation.getEmail())) {
            throw new IllegalArgumentException(
                    "This invitation was sent to a different email address."
            );
        }

        // 10. Prevent duplicate organization membership.
        Organization organization = invitation.getOrganization();

        if (memberRepository.existsByUser_IdAndOrganization_Id(
                recipient.getId(),
                organization.getId()
        )) {
            throw new IllegalArgumentException(
                    "You are already a member of this organization."
            );
        }

        // 11. Create the organization membership.
        OrganizationMember membership = new OrganizationMember();

        membership.setUser(recipient);
        membership.setOrganization(organization);
        membership.setRole(invitation.getRole());

        memberRepository.save(membership);

        // 12. Mark the invitation as accepted.
        invitation.setStatus(InvitationStatus.ACCEPTED);
        invitation.setAcceptedAt(LocalDateTime.now());

        invitationRepository.save(invitation);
    }



@Transactional(readOnly = true)
public List<InvitationResponse> getOrganizationInvitations(
        UUID organizationId,
        Authentication authentication
) {

    // 1. Confirm that the user is authenticated.
    if (authentication == null
            || !authentication.isAuthenticated()
            || !(authentication.getPrincipal()
            instanceof AuthenticatedUserPrincipal principal)) {

        throw new IllegalArgumentException(
                "Authenticated user is required."
        );
    }

    // 2. Confirm that the organization exists.
    organizationRepository.findById(organizationId)
            .orElseThrow(() -> new IllegalArgumentException(
                    "Organization was not found."
            ));

    // 3. Confirm that the user belongs to this organization.
    OrganizationMember membership = memberRepository
            .findByUser_IdAndOrganization_Id(
                    principal.userId(),
                    organizationId
            )
            .orElseThrow(() -> new IllegalArgumentException(
                    "You are not a member of this organization."
            ));

    // 4. Only OWNER and ADMIN can view invitations.
    OrganizationRole role = membership.getRole();

    if (role != OrganizationRole.OWNER
            && role != OrganizationRole.ADMIN) {

        throw new IllegalArgumentException(
                "You do not have permission to view invitations."
        );
    }

    // 5. Retrieve invitations and convert them into response DTOs.
    return invitationRepository.findByOrganization_Id(organizationId)
            .stream()
            .map(invitation -> new InvitationResponse(
                    invitation.getId(),
                    invitation.getEmail(),
                    invitation.getRole(),
                    invitation.getStatus(),
                    invitation.getExpiresAt(),
                    invitation.getCreatedAt()
            ))
            .toList();
    }



@Transactional
public void revokeInvitation(
        UUID organizationId,
        UUID invitationId,
        Authentication authentication
) {

    // 1. Confirm that the user is authenticated.
    if (authentication == null
            || !authentication.isAuthenticated()
            || !(authentication.getPrincipal()
            instanceof AuthenticatedUserPrincipal principal)) {

        throw new IllegalArgumentException(
                "Authenticated user is required."
        );
    }

    // 2. Find the user's membership in this organization.
    OrganizationMember membership = memberRepository
            .findByUser_IdAndOrganization_Id(
                    principal.userId(),
                    organizationId
            )
            .orElseThrow(() -> new IllegalArgumentException(
                    "You are not a member of this organization."
            ));

    // 3. Only OWNER and ADMIN can revoke invitations.
    OrganizationRole role = membership.getRole();

    if (role != OrganizationRole.OWNER
            && role != OrganizationRole.ADMIN) {

        throw new IllegalArgumentException(
                "You do not have permission to revoke invitations."
        );
    }

    // 4. Find the invitation within the specified organization.
    Invitation invitation = invitationRepository
            .findByIdAndOrganization_Id(
                    invitationId,
                    organizationId
            )
            .orElseThrow(() -> new IllegalArgumentException(
                    "Invitation was not found."
            ));

            if (role == OrganizationRole.ADMIN
                    && invitation.getRole() == OrganizationRole.ADMIN) {

                throw new IllegalArgumentException(
                        "Only an OWNER can revoke an ADMIN invitation."
                );
            }
    // 5. Only pending invitations can be revoked.
    if (invitation.getStatus() != InvitationStatus.PENDING) {
        throw new IllegalArgumentException(
                "Only pending invitations can be revoked."
        );
    }

    // 6. Mark the invitation as revoked.
    invitation.setStatus(InvitationStatus.REVOKED);

    invitationRepository.save(invitation);
}

}
