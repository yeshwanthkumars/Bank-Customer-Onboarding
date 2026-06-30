package com.bank.customer.onboarding.exception;

public class MandatoryDocumentsMissingException extends RuntimeException{
    public MandatoryDocumentsMissingException(String message){
        super(message);
    }
}
