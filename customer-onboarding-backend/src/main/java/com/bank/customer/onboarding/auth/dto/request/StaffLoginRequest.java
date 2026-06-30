package com.bank.customer.onboarding.auth.dto.request;

import jakarta.validation.constraints.NotBlank;

public record StaffLoginRequest(

        @NotBlank(message = "Login Id is required.")
        String loginId,

        @NotBlank(message = "Password is required.")
        String password

) {
}
