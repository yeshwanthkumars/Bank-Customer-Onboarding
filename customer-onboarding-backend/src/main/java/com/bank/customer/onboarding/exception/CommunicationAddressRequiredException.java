package com.bank.customer.onboarding.exception;

public class CommunicationAddressRequiredException extends RuntimeException{
    public CommunicationAddressRequiredException(String message){
        super(message);
    }
}
