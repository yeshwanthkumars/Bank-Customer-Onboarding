package com.bank.customer.onboarding.exception;

public class InvalidAadhaarOtpException
        extends RuntimeException {

    public InvalidAadhaarOtpException(
            String message
    ) {
        super(message);
    }
}
