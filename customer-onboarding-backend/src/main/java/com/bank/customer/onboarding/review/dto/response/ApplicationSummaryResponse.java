package com.bank.customer.onboarding.review.dto.response;

import com.bank.customer.onboarding.common.enums.KycStatus;

import java.time.LocalDateTime;

public record ApplicationSummaryResponse(

        String referenceNumber,
        String firstName,
        String lastName,
        String mobileNumber,
        String aadhaarNumber,
        KycStatus kycStatus,
        LocalDateTime submittedAt
) {
}