package com.bank.customer.onboarding.aadhaar.dto.request;

import jakarta.validation.constraints.Pattern;

public record VerifyAadhaarOtpRequest(

        @Pattern(
                regexp = "^[0-9]{12}$",
                message =
                        "Aadhaar number should contain 12 digits."
        )
        String aadhaarNumber,

        @Pattern(
                regexp = "^[0-9]{6}$",
                message =
                        "OTP should contain 6 digits."
        )
        String otp
) {
}