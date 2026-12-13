package com.cloud_infrastucture.backend.exception;

public class ExpiredVerificationTokenException extends RuntimeException {

    public ExpiredVerificationTokenException(String message) {
        super(message);
    }
}