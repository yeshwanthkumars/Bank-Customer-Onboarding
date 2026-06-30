package com.bank.customer.onboarding.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CustomerLoginRequest(


        @NotBlank(message = "Mobile Number is required.")
        @Pattern(
                regexp = "^[0-9]{10}$",
                message = "Mobile number should contain 10 digits."
        )
        String mobileNumber
) {
}
