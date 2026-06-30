package com.bank.customer.onboarding.aadhaar.dto.response;

public record AadhaarOtpData(
        String mobileNumber,
        String aadhaarNumber,
        String otp,
        int expiryInSeconds
) {
}