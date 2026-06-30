package com.bank.customer.onboarding.exception;

public class AddressNotCompletedException extends RuntimeException{
    public AddressNotCompletedException(String message){
        super(message);
    }
}
