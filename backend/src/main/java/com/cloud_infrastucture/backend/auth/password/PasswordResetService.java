package com.cloud_infrastucture.backend.auth.password;

import com.cloud_infrastucture.backend.auth.dto.ForgotPasswordRequest;
import com.cloud_infrastucture.backend.auth.dto.ResetPasswordRequest;
import com.cloud_infrastucture.backend.user.User;
import com.cloud_infrastucture.backend.user.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;

@Service
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordResetEmailService emailService;
    private final PasswordEncoder passwordEncoder;

    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            PasswordResetEmailService emailService,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {

        userRepository.findByEmail(request.email())
                .ifPresent(user -> {

                    // Remove any previous reset token.
                    tokenRepository.deleteByUser(user);

                    // Generate a secure random token.
                    byte[] randomBytes = new byte[32];
                    secureRandom.nextBytes(randomBytes);

                    String rawToken = Base64.getUrlEncoder()
                            .withoutPadding()
                            .encodeToString(randomBytes);

                    // Store only the SHA-256 hash.
                    String hashedToken = hashToken(rawToken);

                    Instant expiry = Instant.now().plus(15, ChronoUnit.MINUTES);

                    PasswordResetToken resetToken =
                            new PasswordResetToken(
                                    hashedToken,
                                    user,
                                    expiry
                            );

                    tokenRepository.saveAndFlush(resetToken);

                    // Send the original token to the user's email.
                    emailService.sendPasswordResetEmail(
                            user.getEmail(),
                            rawToken
                    );
                });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {

        String hashedToken = hashToken(request.token());

        PasswordResetToken resetToken = tokenRepository
                .findByTokenHash(hashedToken)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid or expired password reset link."
                        )
                );

        if (resetToken.isExpired()) {

            tokenRepository.delete(resetToken);

            throw new IllegalArgumentException(
                    "Invalid or expired password reset link."
            );
        }

        User user = resetToken.getUser();

        // Encrypt the new password.
        user.setPassword(
                passwordEncoder.encode(request.newPassword())
        );

        userRepository.save(user);

        // A reset token must only work once.
        tokenRepository.delete(resetToken);
    }

    private String hashToken(String token) {

        try {

            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hashedBytes = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder().encodeToString(hashedBytes);

        } catch (NoSuchAlgorithmException exception) {

            throw new IllegalStateException(
                    "Unable to securely process password reset token.",
                    exception
            );
        }
    }
}