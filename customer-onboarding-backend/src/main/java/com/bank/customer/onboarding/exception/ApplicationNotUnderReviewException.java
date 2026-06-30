package com.bank.customer.onboarding.exception;

public class ApplicationNotUnderReviewException extends RuntimeException{
    public ApplicationNotUnderReviewException(String message){
        super(message);
    }
}
