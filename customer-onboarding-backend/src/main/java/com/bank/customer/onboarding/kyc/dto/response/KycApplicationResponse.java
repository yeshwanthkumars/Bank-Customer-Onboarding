package com.bank.customer.onboarding.kyc.dto.response;

import com.bank.customer.onboarding.common.enums.KycStatus;

public record KycApplicationResponse(

        String referenceNumber,
        Long customerUserId,
        String mobileNumber,
        String aadhaarNumber,
        KycStatus kycStatus
) {
}