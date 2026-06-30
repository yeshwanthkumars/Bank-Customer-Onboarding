package com.bank.customer.onboarding.document.dto.response;

import com.bank.customer.onboarding.common.enums.DocumentStatus;
import com.bank.customer.onboarding.common.enums.DocumentType;

public record DocumentResponse(

        Long documentId,
        String referenceNumber,
        DocumentType documentType,
        String fileName,
        Integer versionNo,
        DocumentStatus documentStatus,
        String rejectionReason
) {
}