package com.bank.customer.onboarding.exception;

public class ApplicationAlreadyExistsException extends RuntimeException{

    public ApplicationAlreadyExistsException(String message) {
        super(message);
    }
}
