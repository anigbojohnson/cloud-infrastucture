
package com.cloud_infrastucture.backend.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import com.cloud_infrastucture.backend.exception.EmailSendingException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.mail.MailException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.net.URLEncoder;

import org.springframework.core.io.ClassPathResource;
import org.springframework.util.StreamUtils;
import org.springframework.web.util.HtmlUtils;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    @Value("${app.verification.base-url}")
    private String baseUrl;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    private String loadEmailTemplate(String verificationLink) throws IOException {

        ClassPathResource resource = new ClassPathResource(
                "templates/emails/email-verification.html"
        );

        try (InputStream inputStream = resource.getInputStream()) {

            String html = StreamUtils.copyToString(
                    inputStream,
                    StandardCharsets.UTF_8
            );

            String escapedLink = HtmlUtils.htmlEscape(verificationLink);

            return html.replace("{{verificationLink}}", escapedLink);
        }
    }


public void sendVerificationEmail(
        String recipient,
        String rawToken,
        String returnTo) {

    try {
        MimeMessage message = mailSender.createMimeMessage();

        MimeMessageHelper helper = new MimeMessageHelper(
                message,
                true,
                StandardCharsets.UTF_8.name()
        );

        helper.setFrom(senderEmail);
        helper.setTo(recipient);
        helper.setSubject("Verify your Cloud Infrastructure account");

        String verificationLink =
                baseUrl
                + "/api/v1/auth/verify-email?token="
                + URLEncoder.encode(rawToken, StandardCharsets.UTF_8);

        if (returnTo != null && !returnTo.isBlank()) {
            verificationLink += "&returnTo="
                    + URLEncoder.encode(returnTo, StandardCharsets.UTF_8);
        }

        String htmlContent = loadEmailTemplate(verificationLink);

        helper.setText(htmlContent, true);

        mailSender.send(message);

    } catch (MailException | MessagingException | IOException exception) {
        throw new EmailSendingException(
                "Failed to send email, Please try again later",
                exception
        );
    }
}



public void sendInvitationEmail(
        String recipient,
        String rawToken,
        String organizationName,
        String role) {

    try {
        MimeMessage message = mailSender.createMimeMessage();

        MimeMessageHelper helper = new MimeMessageHelper(
                message,
                true,
                StandardCharsets.UTF_8.name()
        );

        helper.setFrom(senderEmail);
        helper.setTo(recipient);
        helper.setSubject(
                "You have been invited to join " + organizationName
        );

        String invitationLink =
                frontendUrl
                + "/invitations/accept?token="
                + URLEncoder.encode(rawToken, StandardCharsets.UTF_8);

        ClassPathResource resource = new ClassPathResource(
                "templates/emails/organization-invitation.html"
        );

        String htmlContent;

        try (InputStream inputStream = resource.getInputStream()) {

            htmlContent = StreamUtils.copyToString(
                    inputStream,
                    StandardCharsets.UTF_8
            );
        }

        htmlContent = htmlContent
                .replace(
                        "{{organizationName}}",
                        HtmlUtils.htmlEscape(organizationName)
                )
                .replace(
                        "{{role}}",
                        HtmlUtils.htmlEscape(role)
                )
                .replace(
                        "{{invitationLink}}",
                        HtmlUtils.htmlEscape(invitationLink)
                );

        helper.setText(htmlContent, true);

        mailSender.send(message);

    } catch (MailException | MessagingException | IOException exception) {

    throw new EmailSendingException(
            "Unable to send organization invitation email. Please try again later.",
            exception
    );
    }
}

}
