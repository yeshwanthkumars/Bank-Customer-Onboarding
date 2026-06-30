package com.bank.customer.onboarding.review.dto.response;

import com.bank.customer.onboarding.common.enums.KycStatus;

public record RejectionResponse(

        String referenceNumber,
        KycStatus kycStatus,
        String comments
) {
}
