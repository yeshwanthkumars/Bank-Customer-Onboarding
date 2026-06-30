package com.bank.customer.onboarding.auth.service;

import org.springframework.stereotype.Service;
import java.util.Map;
import java.util.concurrent.*;

@Service
public class OtpService {

    private final Map<String, String> otpStore =
            new ConcurrentHashMap<>();

    public String generateOtp(String mobileNumber) {

        String otp =
                String.valueOf(
                        ThreadLocalRandom.current()
                                .nextInt(100000, 999999)
                );

        otpStore.put(
                mobileNumber,
                otp
        );

        return otp;
    }

    public boolean verifyOtp(
            String mobileNumber,
            String otp
    ) {

        String storedOtp =
                otpStore.get(mobileNumber);

        return otp.equals(storedOtp);
    }

    public void removeOtp(
            String mobileNumber
    ) {
        otpStore.remove(mobileNumber);
    }
}
