package com.bank.customer.onboarding.audit.repository;

import com.bank.customer.onboarding.audit.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findByEntityNameAndEntityId(String entityName, Long entityId);

    List<AuditLog> findByEntityName(String entityName);

    List<AuditLog> findByPerformedBy(String performedBy);
}

