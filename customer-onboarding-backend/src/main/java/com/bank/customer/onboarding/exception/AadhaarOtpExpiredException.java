package com.bank.customer.onboarding.exception;

public class AadhaarOtpExpiredException extends RuntimeException{

    public AadhaarOtpExpiredException(String message) {
        super(message);
    }
}
