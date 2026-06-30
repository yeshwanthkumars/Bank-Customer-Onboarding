package com.bank.customer.onboarding.aadhaar.dto.response;

public record AadhaarVerificationData(
        String mobileNumber,
        String aadhaarNumber,
        Boolean aadhaarVerified
) {
}