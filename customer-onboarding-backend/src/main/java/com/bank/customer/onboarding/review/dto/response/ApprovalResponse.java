package com.bank.customer.onboarding.review.dto.response;

import com.bank.customer.onboarding.common.enums.KycStatus;

public record ApprovalResponse(

        String referenceNumber,
        String customerId,
        KycStatus kycStatus
) {
}
