package com.edutech.exception;

import org.springframework.http.HttpStatus;

/** Thrown by the service layer when a business validation / rule fails. */
public class UserException extends RuntimeException {
    private final HttpStatus status;

    public UserException(String message) { this(message, HttpStatus.BAD_REQUEST); }

    public UserException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() { return status; }
}
