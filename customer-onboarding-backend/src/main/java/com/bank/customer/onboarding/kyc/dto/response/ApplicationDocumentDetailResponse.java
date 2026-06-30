package com.bank.customer.onboarding.kyc.dto.response;

import com.bank.customer.onboarding.common.enums.DocumentStatus;
import com.bank.customer.onboarding.common.enums.DocumentType;

import java.time.LocalDateTime;

public record ApplicationDocumentDetailResponse(
        Long documentId,
        DocumentType documentType,
        String fileName,
        String fileUrl,
        Integer versionNo,
        DocumentStatus documentStatus,
        String rejectionReason,
        LocalDateTime uploadedAt
) {
}

