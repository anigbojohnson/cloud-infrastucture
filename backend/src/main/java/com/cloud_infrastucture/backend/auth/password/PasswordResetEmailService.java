package com.cloud_infrastucture.backend.auth.password;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class PasswordResetEmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public PasswordResetEmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String recipient, String token) {

        String resetLink = frontendUrl
                + "/reset-password?token="
                + token;

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(recipient);
        message.setSubject("Reset Your Cloud Infrastructure Account Password");

        message.setText(
            "Hello,\n\n"
            + "We received a request to reset your password.\n\n"
            + "Click the link below to create a new password:\n\n"
            + resetLink
            + "\n\nThis link expires in 15 minutes.\n\n"
            + "If you did not request a password reset, you can ignore this email.\n\n"
            + "Regards,\n"
            + "Cloud Infrastructure Team"
        );

        mailSender.send(message);
    }
}