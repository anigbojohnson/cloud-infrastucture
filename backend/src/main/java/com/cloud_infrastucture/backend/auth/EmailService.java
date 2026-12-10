
package com.cloud_infrastucture.backend.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    @Value("${app.verification.base-url:http://localhost:8080}")
    private String baseUrl;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendVerificationEmail(String recipient, String token) {

        String verificationLink =
                baseUrl + "/api/v1/auth/verify-email?token=" + token;

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(recipient);
        message.setSubject("Verify your Cloud Infrastructure account");

        message.setText(
                "Hello,\n\n" +
                "Thank you for registering with Cloud Infrastructure.\n\n" +
                "Please click the link below to verify your email address:\n\n" +
                verificationLink + "\n\n" +
                "This verification link expires after 24 hours.\n\n" +
                "If you did not create this account, you can ignore this email."
        );

        mailSender.send(message);
    }
}
