package com.bank.customer.onboarding.auth.dto.response;

public record LoginResponseData(

        String accessToken,
        String tokenType,
        long expiresIn,
        String customerNumber,
        boolean isNewCustomer

) {
}