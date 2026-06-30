package com.bank.customer.onboarding.kyc.dto.response;

import com.bank.customer.onboarding.common.enums.KycStatus;

import java.time.LocalDateTime;

public record KycApplicationStatusResponse(
        String referenceNumber,
        KycStatus kycStatus,
        String rejectionReason,
        LocalDateTime submittedAt,
        LocalDateTime reviewedAt
) {
}

