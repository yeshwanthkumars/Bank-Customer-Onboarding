package com.bank.customer.onboarding.exception;

public class AadhaarAlreadyVerifiedException extends RuntimeException{

    public AadhaarAlreadyVerifiedException(String message) {
        super(message);
    }
}
