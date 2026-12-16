
package com.cloud_infrastucture.backend.exception;

public class ExpiredInvitationException extends RuntimeException {

    public ExpiredInvitationException(String message) {
        super(message);
    }
}
