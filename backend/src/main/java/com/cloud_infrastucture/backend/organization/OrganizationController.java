
package com.cloud_infrastucture.backend.organization;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

import com.cloud_infrastucture.backend.organization.dto.CreateOrganizationRequest;
import com.cloud_infrastucture.backend.organization.dto.OrganizationResponse;

@RestController
@RequestMapping("/api/v1/organizations")
public class OrganizationController {

    private final OrganizationService organizationService;

    public OrganizationController(
            OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @PostMapping
    public ResponseEntity<OrganizationResponse> createOrganization(
            @RequestBody CreateOrganizationRequest request,
            Authentication authentication) {

        OrganizationResponse response =
            organizationService.createOrganization(
                request,
                authentication
            );

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }
    
    @GetMapping("/{organizationId}")
    public ResponseEntity<OrganizationResponse> getOrganization(
            @PathVariable UUID organizationId,
            Authentication authentication) {

        OrganizationResponse response =
                organizationService.getOrganization(
                        organizationId,
                        authentication
                );

        return ResponseEntity.ok(response);
    }
}
