package com.bank.customer.onboarding.kyc.dto.response;

import com.bank.customer.onboarding.common.enums.KycStatus;

import java.time.LocalDate;

public record CustomerDetailsResponse(

        String referenceNumber,
        String firstName,
        String lastName,
        String guardianName,
        LocalDate dob,
        String email,
        String panNumber,
        Boolean consentAccepted,
        KycStatus kycStatus
) {
}