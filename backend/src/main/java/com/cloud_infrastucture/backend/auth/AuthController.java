
package com.cloud_infrastucture.backend.auth;

import com.cloud_infrastucture.backend.auth.dto.LoginRequest;
import com.cloud_infrastucture.backend.auth.dto.LoginResponse;
import com.cloud_infrastucture.backend.auth.dto.RegisterRequest;
import com.cloud_infrastucture.backend.auth.dto.RegisterResponse;
import com.cloud_infrastucture.backend.auth.dto.ProfileResponse;
import com.cloud_infrastucture.backend.security.AuthenticatedUser;
import com.cloud_infrastucture.backend.security.AuthenticatedUserPrincipal;
import com.cloud_infrastucture.backend.user.UserService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.Map;
import java.net.URI;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.util.UriComponentsBuilder;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserService userService;
    private final EmailVerificationService emailVerificationService;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public AuthController(
            UserService userService,
            EmailVerificationService emailVerificationService) {

        this.userService = userService;
        this.emailVerificationService = emailVerificationService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(
            @Valid @RequestBody RegisterRequest request) {
                
        RegisterResponse response = userService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = userService.login(request);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<ProfileResponse> getProfile() {

        AuthenticatedUserPrincipal principal =
                AuthenticatedUser.getPrincipal();

                
        ProfileResponse response = new ProfileResponse(
                principal.userId(),
                principal.email(),
                principal.firstName(),
                principal.memberships()
        );

        System.out.println("user profile: " + response);
        return ResponseEntity.ok(response);
    }




    @GetMapping("/verify-email")
    public ResponseEntity<Void> verifyEmail(
            @RequestParam String token,
            @RequestParam(required = false) String returnTo) {

        emailVerificationService.verifyEmail(token);

        UriComponentsBuilder loginUri =
                UriComponentsBuilder
                        .fromUriString(frontendUrl.replaceAll("/+$", ""))
                        .path("/login")
                        .queryParam("verified", "true");

        if (isSafeReturnTo(returnTo)) {
            loginUri.queryParam("returnTo", returnTo);
        }

        URI redirectUri = loginUri
                .build()
                .encode()
                .toUri();

        return ResponseEntity
                .status(HttpStatus.FOUND)
                .location(redirectUri)
                .build();
    }

    private boolean isSafeReturnTo(String returnTo) {

        if (returnTo == null || returnTo.isBlank()) {
            return false;
        }

        try {
            URI destination = URI.create(returnTo);

            return !destination.isAbsolute()
                    && destination.getRawAuthority() == null
                    && destination.getRawFragment() == null
                    && "/invitations/accept".equals(destination.getPath())
                    && !returnTo.startsWith("//")
                    && !returnTo.contains("\\")
                    && !returnTo.contains("\r")
                    && !returnTo.contains("\n");

        } catch (IllegalArgumentException exception) {
            return false;
        }
    }

}
