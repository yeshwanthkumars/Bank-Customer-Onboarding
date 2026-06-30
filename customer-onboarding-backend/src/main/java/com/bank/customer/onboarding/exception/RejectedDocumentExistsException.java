package com.bank.customer.onboarding.exception;

public class RejectedDocumentExistsException extends RuntimeException{
    public RejectedDocumentExistsException(String message){
        super(message);
    }
}
