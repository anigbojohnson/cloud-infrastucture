
package com.cloud_infrastucture.backend.auth;

import com.cloud_infrastucture.backend.user.User;
import com.cloud_infrastucture.backend.user.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cloud_infrastucture.backend.exception.InvalidVerificationTokenException;
import com.cloud_infrastucture.backend.exception.ExpiredVerificationTokenException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.UUID;

@Service
public class EmailVerificationService {

    private final EmailVerificationTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    public EmailVerificationService(
            EmailVerificationTokenRepository tokenRepository,
            UserRepository userRepository,
            EmailService emailService) {

        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @Transactional
    public void sendVerificationEmail(User user, String returnTo) {

        // Remove any previous verification token for this user.
        
        tokenRepository.deleteByUserId(user.getId());
        // Generate a cryptographically secure random token.
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        // Store only the SHA-256 hash in the database.
        EmailVerificationToken verificationToken =
                new EmailVerificationToken();

        verificationToken.setTokenHash(hashToken(rawToken));
        verificationToken.setUser(user);
        verificationToken.setExpiresAt(
                LocalDateTime.now().plusHours(24)
        );

        tokenRepository.save(verificationToken);

        // Send the original token to the user's email.
        emailService.sendVerificationEmail(
                user.getEmail(),
                rawToken,
                returnTo
        );
    }

        @Transactional
        public void verifyEmail(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
                throw new InvalidVerificationTokenException(
                        "Verification token is required."
                );
        }

        String hashedToken = hashToken(rawToken);

        EmailVerificationToken verificationToken =
                tokenRepository.findByTokenHash(hashedToken)
                        .orElseThrow(() ->
                                new InvalidVerificationTokenException(
                                        "Invalid verification link."
                                )
                        );

        if (verificationToken.getExpiresAt().isBefore(LocalDateTime.now())) {

                throw new ExpiredVerificationTokenException(
                        "Your verification link has expired. Please register again."
                );
        }

        User user = verificationToken.getUser();

        if (user.isEmailVerified()) {
                tokenRepository.delete(verificationToken);
                return;
        }

        user.setEmailVerified(true);
        userRepository.save(user);

        // Verification tokens can only be used once.
        tokenRepository.delete(verificationToken);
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
            "Unable to process verification token.",
            exception
        );
    }
  }
}
