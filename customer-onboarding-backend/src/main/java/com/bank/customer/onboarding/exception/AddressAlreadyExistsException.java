package com.bank.customer.onboarding.exception;

public class AddressAlreadyExistsException extends RuntimeException{
    public AddressAlreadyExistsException(String message){
        super(message);
    }
}
