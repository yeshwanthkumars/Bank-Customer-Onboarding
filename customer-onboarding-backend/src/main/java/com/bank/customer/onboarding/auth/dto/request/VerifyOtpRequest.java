package com.bank.customer.onboarding.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record VerifyOtpRequest(

        @NotBlank(message = "Mobile number is required.")
        @Pattern(
                regexp = "^[0-9]{10}$",
                message = "Mobile number should contain 10 digits."
        )
        String mobileNumber,

        @NotBlank(message = "OTP is required.")
        String otp
) {
}
