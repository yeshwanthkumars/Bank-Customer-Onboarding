package com.bank.customer.onboarding.exception;

public class InvalidApplicationStatusException extends RuntimeException {

    public InvalidApplicationStatusException(
            String message
    ) {
        super(message);
    }
}
