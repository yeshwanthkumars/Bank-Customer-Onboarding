package com.bank.customer.onboarding.audit.service.impl;

import com.bank.customer.onboarding.audit.entity.AuditLog;
import com.bank.customer.onboarding.audit.repository.AuditLogRepository;
import com.bank.customer.onboarding.audit.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Override
    public AuditLog logAction(
            String entityName,
            Long entityId,
            String action,
            String performedBy,
            String oldValue,
            String newValue
    ) {

        AuditLog auditLog = AuditLog
                .builder()
                .entityName(entityName)
                .entityId(entityId)
                .action(action)
                .performedBy(performedBy)
                .oldValue(oldValue)
                .newValue(newValue)
                .actionTime(LocalDateTime.now())
                .build();

        return auditLogRepository.save(auditLog);
    }

    @Override
    public List<AuditLog> getAuditsByEntity(String entityName, Long entityId) {
        return auditLogRepository.findByEntityNameAndEntityId(entityName, entityId);
    }

    @Override
    public List<AuditLog> getAuditsByEntityType(String entityName) {
        return auditLogRepository.findByEntityName(entityName);
    }

    @Override
    public List<AuditLog> getAuditsByPerformedBy(String performedBy) {
        return auditLogRepository.findByPerformedBy(performedBy);
    }
}

