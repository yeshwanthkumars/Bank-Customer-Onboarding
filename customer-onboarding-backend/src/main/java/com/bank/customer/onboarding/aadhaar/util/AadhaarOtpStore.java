package com.bank.customer.onboarding.aadhaar.util;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class AadhaarOtpStore {

    private final Map<String, String>
            otpStore =
            new ConcurrentHashMap<>();

    public void saveOtp(
            String aadhaarNumber,
            String otp
    ) {
        otpStore.put(
                aadhaarNumber,
                otp
        );
    }

    public String getOtp(
            String aadhaarNumber
    ) {
        return otpStore.get(
                aadhaarNumber
        );
    }

    public void removeOtp(
            String aadhaarNumber
    ) {
        otpStore.remove(
                aadhaarNumber
        );
    }
}
