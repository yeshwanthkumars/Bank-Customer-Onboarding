package com.bank.customer.onboarding.kyc.dto.response;

import com.bank.customer.onboarding.common.enums.KycStatus;

import java.time.LocalDateTime;

public record CustomerDashboardItemResponse(
        String referenceNumber,
        String customerId,
        KycStatus kycStatus,
        LocalDateTime submittedAt,
        LocalDateTime reviewedAt,
        String rejectionReason
) {
}

