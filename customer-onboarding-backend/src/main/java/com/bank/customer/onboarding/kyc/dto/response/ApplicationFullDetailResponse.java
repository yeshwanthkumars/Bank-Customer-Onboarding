package com.bank.customer.onboarding.kyc.dto.response;

import com.bank.customer.onboarding.common.enums.KycStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record ApplicationFullDetailResponse(
        String referenceNumber,
        KycStatus kycStatus,
        Long userId,
        String mobileNumber,
        String aadhaarNumber,
        String customerId,
        String firstName,
        String lastName,
        String guardianName,
        LocalDate dob,
        String email,
        String panNumber,
        LocalDateTime submittedAt,
        LocalDateTime reviewedAt,
        String rejectionReason,
        List<ApplicationAddressDetailResponse> addressDetails,
        List<ApplicationDocumentDetailResponse> documentDetails
) {
}

