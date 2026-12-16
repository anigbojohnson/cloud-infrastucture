
package com.cloud_infrastucture.backend.invitation;

import com.cloud_infrastucture.backend.invitation.dto.AcceptInvitationRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/invitations")
public class InvitationAcceptanceController {

    private final InvitationService invitationService;

    public InvitationAcceptanceController(
            InvitationService invitationService
    ) {
        this.invitationService = invitationService;
    }

    @PostMapping("/accept")
    public ResponseEntity<Void> acceptInvitation(
            @RequestBody AcceptInvitationRequest request,
            Authentication authentication
    ) {

        invitationService.acceptInvitation(
                request,
                authentication
        );

        return ResponseEntity.noContent().build();
    }
}
