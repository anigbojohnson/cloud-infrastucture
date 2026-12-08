
package com.cloud_infrastucture.backend.user;

import com.cloud_infrastucture.backend.auth.dto.LoginRequest;
import com.cloud_infrastucture.backend.auth.dto.LoginResponse;
import com.cloud_infrastucture.backend.auth.dto.RegisterRequest;
import com.cloud_infrastucture.backend.auth.dto.RegisterResponse;
import com.cloud_infrastucture.backend.organization.Organization;
import com.cloud_infrastucture.backend.organization.OrganizationMember;
import com.cloud_infrastucture.backend.organization.OrganizationMemberRepository;
import com.cloud_infrastucture.backend.organization.OrganizationRepository;
import com.cloud_infrastucture.backend.organization.OrganizationRole;
import com.cloud_infrastucture.backend.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final OrganizationMemberRepository organizationMemberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(
            UserRepository userRepository,
            OrganizationRepository organizationRepository,
            OrganizationMemberRepository organizationMemberRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.organizationMemberRepository = organizationMemberRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists"
            );
        }

        // Create the user.
        User user = new User();
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setEmail(email);
        user.setPassword(
                passwordEncoder.encode(request.password())
        );

        User savedUser = userRepository.save(user);

        // Create the organisation.
        Organization organization = new Organization();
        organization.setName(request.organizationName().trim());

        String baseSlug = request.organizationName()
                .trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");

        if (baseSlug.isBlank()) {
            baseSlug = "organization";
        }

        String slug = baseSlug + "-"
                + UUID.randomUUID().toString().substring(0, 8);

        organization.setSlug(slug);

        Organization savedOrganization =
                organizationRepository.save(organization);

        // Make the registering user the organisation owner.
        OrganizationMember membership = new OrganizationMember();
        membership.setUser(savedUser);
        membership.setOrganization(savedOrganization);
        membership.setRole(OrganizationRole.OWNER);

        organizationMemberRepository.save(membership);

        return new RegisterResponse(
                savedUser.getId(),
                savedUser.getFirstName(),
                savedUser.getLastName(),
                savedUser.getEmail(),
                savedOrganization.getId(),
                savedOrganization.getName(),
                OrganizationRole.OWNER.name(),
                "Registration successful"
        );
    }

    public LoginResponse login(LoginRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid email or password"
                        )
                );

        if (!passwordEncoder.matches(
                request.password(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Invalid email or password"
            );
        }

        String token = jwtService.generateToken(
                user.getId(),
                user.getEmail()
        );

        return new LoginResponse(
                user.getId(),
                user.getEmail(),
                token,
                "Bearer",
                jwtService.getExpirationMs() / 1000
        );
    }
}
