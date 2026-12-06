
package com.cloud_infrastucture.backend.organization;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrganizationMemberRepository
        extends JpaRepository<OrganizationMember, UUID> {

    List<OrganizationMember> findByUser_Id(UUID userId);

    List<OrganizationMember> findByOrganization_Id(UUID organizationId);

    Optional<OrganizationMember> findByUser_IdAndOrganization_Id(
        UUID userId,
        UUID organizationId
    );

    boolean existsByUser_IdAndOrganization_Id(
        UUID userId,
        UUID organizationId
    );
}
