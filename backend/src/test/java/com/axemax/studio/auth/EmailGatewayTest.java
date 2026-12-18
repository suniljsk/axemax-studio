package com.axemax.studio.auth;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class EmailGatewayTest {

    @Test
    void sendsWelcomeEmailThroughBrevoApi() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://api.brevo.test/v3/smtp/email"))
            .andExpect(method(HttpMethod.POST))
            .andExpect(header("api-key", "test-key"))
            .andExpect(jsonPath("$.sender.email").value("hello@foliocraft.test"))
            .andExpect(jsonPath("$.sender.name").value("Foliocraft"))
            .andExpect(jsonPath("$.replyTo.email").value("hello@foliocraft.test"))
            .andExpect(jsonPath("$.to[0].email").value("asha@example.com"))
            .andExpect(jsonPath("$.subject").value("Welcome to Foliocraft!"))
            .andRespond(withSuccess("{\"messageId\":\"1\"}", MediaType.APPLICATION_JSON));

        EmailGateway gateway = new EmailGateway(new JavaMailSenderImpl(), builder, "test-key",
            "https://api.brevo.test", "hello@foliocraft.test", "Foliocraft");
        assertThat(gateway.usesApi()).isTrue();
        gateway.send("asha@example.com", "asha", WelcomeEmail.SUBJECT,
            WelcomeEmail.text("asha", "https://site.test/"), WelcomeEmail.html("asha", "https://site.test/"));
        server.verify();
    }

    @Test
    void welcomeEmailEscapesUsernameAndLinksToSite() {
        String html = WelcomeEmail.html("<b>x</b>", "https://site.test/");
        assertThat(html).contains("&lt;b&gt;x&lt;/b&gt;").contains("href=\"https://site.test/\"").contains("Tips for a standout portfolio").doesNotContain("<b>x</b>");
        assertThat(WelcomeEmail.text("asha", "https://site.test/")).contains("Hi asha").contains("https://site.test/");
    }

    @Test
    void fallsBackToSmtpWithoutApiKey() {
        EmailGateway gateway = new EmailGateway(new JavaMailSenderImpl(), RestClient.builder(), " ",
            "https://api.brevo.test", "a@b.test", "Foliocraft");
        assertThat(gateway.usesApi()).isFalse();
    }
}
