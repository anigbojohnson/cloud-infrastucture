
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

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserService userService;
    private final EmailVerificationService emailVerificationService;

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
                principal.memberships()
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/verify-email")
    public ResponseEntity<String> verifyEmail(
            @RequestParam String token) {

        emailVerificationService.verifyEmail(token);
        URI loginUri = URI.create(
            "http://localhost:3000/login?verified=true"
        );
        System.out.println("jesus is lord");
        return ResponseEntity
            .status(HttpStatus.FOUND)
            .location(loginUri)
            .build();
    }
}
