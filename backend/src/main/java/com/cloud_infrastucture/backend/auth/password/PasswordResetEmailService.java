
package com.cloud_infrastucture.backend.auth.password;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

import jakarta.mail.MessagingException;
import com.cloud_infrastucture.backend.exception.EmailSendingException;
import jakarta.mail.internet.MimeMessage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.StreamUtils;
import org.springframework.web.util.HtmlUtils;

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

        try {
            MimeMessage message = mailSender.createMimeMessage();

            MimeMessageHelper helper = new MimeMessageHelper(
                    message,
                    true,
                    StandardCharsets.UTF_8.name()
            );

            helper.setFrom(senderEmail);
            helper.setTo(recipient);
            helper.setSubject("Reset Your Cloud Infrastructure Account Password");

            String htmlContent = loadEmailTemplate(resetLink);

            helper.setText(htmlContent, true);

            mailSender.send(message);

        } catch (MessagingException | IOException exception) {
            throw new EmailSendingException(
                    "Failed to send password reset email.",
                    exception
            );
        }
    }

    private String loadEmailTemplate(String resetLink) throws IOException {

        ClassPathResource resource = new ClassPathResource(
                "templates/emails/password-reset.html"
        );

        try (InputStream inputStream = resource.getInputStream()) {

            String html = StreamUtils.copyToString(
                    inputStream,
                    StandardCharsets.UTF_8
            );

            String escapedLink = HtmlUtils.htmlEscape(resetLink);

            return html.replace("{{resetLink}}", escapedLink);
        }
    }
}
