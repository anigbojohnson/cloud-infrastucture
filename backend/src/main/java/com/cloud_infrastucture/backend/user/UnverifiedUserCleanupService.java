
package com.cloud_infrastucture.backend.user;

import com.cloud_infrastucture.backend.auth.EmailVerificationTokenRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class UnverifiedUserCleanupService {

    private final UserRepository userRepository;
    private final EmailVerificationTokenRepository tokenRepository;

    public UnverifiedUserCleanupService(
            UserRepository userRepository,
            EmailVerificationTokenRepository tokenRepository) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
    }

    @Scheduled(fixedDelay = 900000)
    @Transactional
    public void deleteExpiredUnverifiedUsers() {

        LocalDateTime cutoff = LocalDateTime.now().minusHours(24);

        List<User> expiredUsers =
                userRepository.findByEmailVerifiedFalseAndCreatedAtBefore(cutoff);

        if (expiredUsers.isEmpty()) {
            return;
        }

        List<UUID> expiredUserIds = expiredUsers.stream()
                .map(User::getId)
                .toList();

        tokenRepository.deleteByUserIds(expiredUserIds);

        userRepository.deleteAll(expiredUsers);

        System.out.println(
                "Deleted " + expiredUsers.size()
                + " unverified user account(s)."
        );
    }
}
