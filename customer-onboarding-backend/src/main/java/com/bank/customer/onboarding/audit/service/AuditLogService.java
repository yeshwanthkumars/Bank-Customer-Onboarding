package com.bank.customer.onboarding.audit.service;

import com.bank.customer.onboarding.audit.entity.AuditLog;

import java.util.List;

public interface AuditLogService {

    AuditLog logAction(
            String entityName,
            Long entityId,
            String action,
            String performedBy,
            String oldValue,
            String newValue
    );

    List<AuditLog> getAuditsByEntity(String entityName, Long entityId);

    List<AuditLog> getAuditsByEntityType(String entityName);

    List<AuditLog> getAuditsByPerformedBy(String performedBy);
}

