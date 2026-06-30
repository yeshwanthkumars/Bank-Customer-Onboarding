package com.bank.customer.onboarding.exception;

public class InactiveStaffException
        extends RuntimeException {

    public InactiveStaffException(String message) {
        super(message);
    }
}