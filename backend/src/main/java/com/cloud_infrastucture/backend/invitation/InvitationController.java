
package com.cloud_infrastucture.backend.invitation;

import java.util.UUID;

import com.cloud_infrastucture.backend.invitation.dto.CreateInvitationRequest;
import com.cloud_infrastucture.backend.invitation.dto.InvitationResponse;
import com.cloud_infrastucture.backend.invitation.dto.AcceptInvitationRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/organizations/{organizationId}/invitations")
public class InvitationController {

    private final InvitationService invitationService;

    public InvitationController(InvitationService invitationService) {
        this.invitationService = invitationService;
    }

    @PostMapping
    public ResponseEntity<InvitationResponse> createInvitation(
            @PathVariable UUID organizationId,
            @RequestBody CreateInvitationRequest request,
            Authentication authentication
    ) {

        Invitation invitation = invitationService.createInvitation(
                organizationId,
                request,
                authentication
        );

        InvitationResponse response = new InvitationResponse(
                invitation.getId(),
                invitation.getEmail(),
                invitation.getRole(),
                invitation.getStatus(),
                invitation.getExpiresAt(),
                invitation.getCreatedAt()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }



    @GetMapping
    public ResponseEntity<List<InvitationResponse>> getOrganizationInvitations(
            @PathVariable UUID organizationId,
            Authentication authentication
    ) {

        List<InvitationResponse> invitations =
                invitationService.getOrganizationInvitations(
                        organizationId,
                        authentication
                );

        return ResponseEntity.ok(invitations);
    }


@DeleteMapping("/{invitationId}")
public ResponseEntity<Void> revokeInvitation(
        @PathVariable UUID organizationId,
        @PathVariable UUID invitationId,
        Authentication authentication
) {

    invitationService.revokeInvitation(
            organizationId,
            invitationId,
            authentication
    );

    return ResponseEntity.noContent().build();
}

}
