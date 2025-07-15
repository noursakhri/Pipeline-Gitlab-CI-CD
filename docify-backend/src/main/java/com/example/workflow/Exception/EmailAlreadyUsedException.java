package com.example.workflow.Exception;

public class EmailAlreadyUsedException extends RuntimeException {
    public EmailAlreadyUsedException(String email) {
        super("L'email '" + email + "' est déjà utilisé");
    }
}