package com.bank.customer.onboarding.document.dto.response;

import com.bank.customer.onboarding.common.enums.DocumentStatus;
import com.bank.customer.onboarding.common.enums.DocumentType;

public record DocumentUploadResponse(

        String referenceNumber,
        DocumentType documentType,
        String fileName,
        String fileUrl,
        Integer versionNo,
        DocumentStatus documentStatus
) {
}
