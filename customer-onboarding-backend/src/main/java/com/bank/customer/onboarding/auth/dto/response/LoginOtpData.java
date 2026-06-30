package com.bank.customer.onboarding.auth.dto.response;

public record LoginOtpData (

        String otp,
        String mobileNumber,
        int expiryInSeconds
)
{ }
