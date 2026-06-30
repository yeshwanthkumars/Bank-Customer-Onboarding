package com.bank.customer.onboarding.exception;

public class CustomerDetailsNotCompletedException extends RuntimeException{
    public CustomerDetailsNotCompletedException(String message){
        super(message);
    }
}
