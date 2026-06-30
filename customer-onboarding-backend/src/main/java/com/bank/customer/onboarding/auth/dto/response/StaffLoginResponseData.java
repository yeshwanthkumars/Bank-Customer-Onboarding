package com.bank.customer.onboarding.auth.dto.response;

public record StaffLoginResponseData(
        String accessToken,
        String tokenType,
        long expiresIn,
        String firstName,
        String lastName,
        String staffId
) {
}
