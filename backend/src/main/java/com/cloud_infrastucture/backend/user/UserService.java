
package com.cloud_infrastucture.backend.user;

import com.cloud_infrastucture.backend.auth.dto.LoginRequest;
import com.cloud_infrastucture.backend.auth.dto.LoginResponse;
import com.cloud_infrastucture.backend.auth.dto.RegisterRequest;
import com.cloud_infrastucture.backend.auth.dto.RegisterResponse;
import com.cloud_infrastucture.backend.security.JwtService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.cloud_infrastucture.backend.exception.EmailNotVerifiedException;
import com.cloud_infrastucture.backend.exception.DuplicateEmailException;

import java.util.Locale;
import java.util.UUID;

import com.cloud_infrastucture.backend.auth.EmailVerificationService;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailVerificationService emailVerificationService;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailVerificationService emailVerificationService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailVerificationService = emailVerificationService;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new DuplicateEmailException(
                    "An account with this email already exists"
            );
        }

        User user = new User();
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setEmailVerified(false);

        User savedUser;

        try {
            savedUser = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException exception) {
            throw new DuplicateEmailException(
                    "An account with this email already exists"
            );
        }

        // Generate token and send verification email.
        emailVerificationService.sendVerificationEmail(savedUser);

        return new RegisterResponse(
                savedUser.getId(),
                savedUser.getFirstName(),
                savedUser.getLastName(),
                savedUser.getEmail(),
               "Registration successful. A verification email has been sent to your email address."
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

            // Check whether the user's email has been verified.
            if (!user.isEmailVerified()) {
                throw new EmailNotVerifiedException(
                        "Please verify your email address before logging in."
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


        public void resendVerificationEmail(String email) {

            String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

            userRepository.findByEmail(normalizedEmail)
                .filter(user -> !user.isEmailVerified())
                .ifPresent(emailVerificationService::sendVerificationEmail);
        }

}
