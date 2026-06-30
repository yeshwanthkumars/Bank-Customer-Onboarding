package com.bank.customer.onboarding.exception;

public class InvalidAgeException extends RuntimeException {

    public InvalidAgeException(
            String message
    ) {
        super(message);
    }
}