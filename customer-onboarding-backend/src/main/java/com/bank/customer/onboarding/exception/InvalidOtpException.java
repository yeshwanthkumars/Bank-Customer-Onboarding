package com.bank.customer.onboarding.exception;

public class InvalidOtpException
        extends RuntimeException {

    public InvalidOtpException(String message) {
        super(message);
    }
}