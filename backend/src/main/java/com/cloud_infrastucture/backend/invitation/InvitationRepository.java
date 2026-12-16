
package com.cloud_infrastucture.backend.invitation;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface InvitationRepository
        extends JpaRepository<Invitation, UUID> {

    Optional<Invitation> findByTokenHash(String tokenHash);

    List<Invitation> findByOrganization_Id(UUID organizationId);

    Optional<Invitation> findByIdAndOrganization_Id(
            UUID invitationId,
            UUID organizationId
    );

    boolean existsByOrganization_IdAndEmailIgnoreCaseAndStatus(
            UUID organizationId,
            String email,
            InvitationStatus status
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT i
        FROM Invitation i
        WHERE i.tokenHash = :tokenHash
        """)
    Optional<Invitation> findByTokenHashForUpdate(
            @Param("tokenHash") String tokenHash
    );
}
