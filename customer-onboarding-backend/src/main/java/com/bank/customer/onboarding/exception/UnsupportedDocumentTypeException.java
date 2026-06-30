package com.bank.customer.onboarding.exception;

public class UnsupportedDocumentTypeException extends RuntimeException
{
    public UnsupportedDocumentTypeException(String message)
    {
        super(message);
    }
}
