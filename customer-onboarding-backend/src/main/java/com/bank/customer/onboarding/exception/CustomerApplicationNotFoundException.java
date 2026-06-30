package com.bank.customer.onboarding.exception;

public class CustomerApplicationNotFoundException
        extends RuntimeException {

    public CustomerApplicationNotFoundException(
            String message
    ) {
        super(message);
    }
}
