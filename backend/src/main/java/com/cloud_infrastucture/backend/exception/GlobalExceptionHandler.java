
package com.cloud_infrastucture.backend.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import com.cloud_infrastucture.backend.exception.DuplicateEmailException;
import com.cloud_infrastucture.backend.exception.EmailSendingException;
import com.cloud_infrastucture.backend.exception.InvalidVerificationTokenException;
import com.cloud_infrastucture.backend.exception.ExpiredVerificationTokenException;
import com.cloud_infrastucture.backend.exception.ExpiredInvitationException;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.HashMap;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationErrors(
            MethodArgumentNotValidException exception) {

        Map<String, String> fieldErrors = new LinkedHashMap<>();

        exception.getBindingResult()
                .getFieldErrors()
                .forEach(error -> {
                    fieldErrors.putIfAbsent(
                            error.getField(),
                            error.getDefaultMessage()
                    );
                });

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Validation failed");
        response.put("errors", fieldErrors);

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(response);
    }



        @ExceptionHandler(DuplicateEmailException.class)
        public ResponseEntity<Map<String, String>> handleDuplicateEmail(
                DuplicateEmailException exception) {

        Map<String, String> response = new LinkedHashMap<>();

        response.put("message", exception.getMessage());

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(response);
        }

        @ExceptionHandler(EmailNotVerifiedException.class)
        public ResponseEntity<Map<String, String>> handleEmailNotVerified(
                EmailNotVerifiedException exception) {

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", exception.getMessage());

        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(response);
        }

@ExceptionHandler(EmailSendingException.class)
        public ResponseEntity<Map<String, String>> handleEmailSendingException(
                EmailSendingException exception) {

        Map<String, String> response = new HashMap<>();

        response.put("message", exception.getMessage());

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(response);
        }

     @ExceptionHandler(InvalidVerificationTokenException.class)
     public ResponseEntity<Map<String, String>> handleInvalidVerificationToken(
                InvalidVerificationTokenException exception) {

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(Map.of("message", exception.getMessage()));
     }


     @ExceptionHandler(ExpiredVerificationTokenException.class)
     public ResponseEntity<Map<String, String>> handleExpiredVerificationToken(
                ExpiredVerificationTokenException exception) {

        return ResponseEntity
                .status(HttpStatus.GONE)
                .body(Map.of("message", exception.getMessage()));
      }

      @ExceptionHandler(IllegalArgumentException.class)
        public ResponseEntity<Map<String, String>> handleIllegalArgument(
                IllegalArgumentException exception) {

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", exception.getMessage());

        return ResponseEntity
                .badRequest()
                .body(response);
        }

        @ExceptionHandler(ExpiredInvitationException.class)
        public ResponseEntity<Map<String, String>> handleExpiredInvitation(
                ExpiredInvitationException exception
        ) {

        return ResponseEntity
                .status(HttpStatus.GONE)
                .body(Map.of("message", exception.getMessage()));
        }

}
