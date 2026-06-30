package com.bank.customer.onboarding.exception;

public class CustomerAlreadyCreatedException extends RuntimeException{
    public CustomerAlreadyCreatedException(String message){
        super(message);
    }
}
