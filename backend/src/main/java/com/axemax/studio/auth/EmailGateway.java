package com.axemax.studio.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

/**
 * Sends email through Brevo's HTTPS API when BREVO_API_KEY is set (works on hosts that block
 * SMTP ports, such as Render's free plan), otherwise through the configured SMTP server.
 */
@Component
public class EmailGateway {
    private static final Logger log = LoggerFactory.getLogger(EmailGateway.class);

    private final JavaMailSender smtp;
    private final RestClient brevo;
    private final String apiKey;
    private final String fromEmail;
    private final String fromName;

    public EmailGateway(JavaMailSender smtp, RestClient.Builder http,
        @Value("${app.mail.brevo.api-key:}") String apiKey,
        @Value("${app.mail.brevo.base-url:https://api.brevo.com}") String baseUrl,
        @Value("${app.mail.from}") String fromEmail,
        @Value("${app.mail.from-name:Foliocraft}") String fromName) {
        this.smtp = smtp;
        this.brevo = http.baseUrl(baseUrl).build();
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.fromEmail = fromEmail;
        this.fromName = fromName;
    }

    public boolean usesApi() {
        return !apiKey.isEmpty();
    }

    public void send(String to, String toName, String subject, String text, String html) {
        if (usesApi()) {
            brevo.post().uri("/v3/smtp/email")
                .header("api-key", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(Map.of(
                    "sender", Map.of("name", fromName, "email", fromEmail),
                    "replyTo", Map.of("email", fromEmail),
                    "to", List.of(Map.of("email", to, "name", toName)),
                    "subject", subject,
                    "textContent", text,
                    "htmlContent", html))
                .retrieve()
                .toBodilessEntity();
            log.info("Email '{}' sent via Brevo", subject);
            return;
        }
        try {
            var message = smtp.createMimeMessage();
            var helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(fromEmail, fromName);
            helper.setTo(to);
            helper.setReplyTo(fromEmail);
            helper.setSubject(subject);
            helper.setText(text, html);
            smtp.send(message);
        } catch (jakarta.mail.MessagingException | java.io.UnsupportedEncodingException e) {
            throw new IllegalStateException("Could not build email", e);
        }
    }
}
