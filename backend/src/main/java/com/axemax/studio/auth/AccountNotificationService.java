package com.axemax.studio.auth;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.util.concurrent.atomic.AtomicBoolean;

@Service
public class AccountNotificationService {
    private final EmailGateway email;
    private final String publicBaseUrl;
    private final String twilioAccountSid;
    private final String twilioAuthToken;
    private final String twilioFromNumber;
    private final AtomicBoolean twilioInitialized = new AtomicBoolean(false);

    public AccountNotificationService(EmailGateway email,
        @Value("${app.public-base-url}") String publicBaseUrl,
        @Value("${app.sms.twilio.account-sid:}") String twilioAccountSid,
        @Value("${app.sms.twilio.auth-token:}") String twilioAuthToken,
        @Value("${app.sms.twilio.from-number:}") String twilioFromNumber) {
        this.email = email;
        this.publicBaseUrl = publicBaseUrl.replaceAll("/+$", "");
        this.twilioAccountSid = twilioAccountSid;
        this.twilioAuthToken = twilioAuthToken;
        this.twilioFromNumber = twilioFromNumber;
    }

    public void sendEmailVerification(String to, String username, String token) {
        String link = publicBaseUrl + "/verify-email?token=" + token;
        String text = "Hi " + username + ",\n\n"
            + "Thanks for joining Foliocraft. Confirm your email using this link (valid for 24 hours):\n"
            + link + "\n\n"
            + "If you did not create this account, you can ignore this email.";
        email.send(to, username, "Confirm your Foliocraft email", text,
            "<p>Hi " + org.springframework.web.util.HtmlUtils.htmlEscape(username) + ",</p>"
            + "<p>Thanks for joining Foliocraft. <a href=\"" + link + "\">Confirm your email</a> (valid for 24 hours).</p>"
            + "<p>If you did not create this account, you can ignore this email.</p>");
    }

    public void sendWelcomeEmail(String to, String username) {
        String siteUrl = publicBaseUrl + "/";
        email.send(to, username, WelcomeEmail.SUBJECT,
            WelcomeEmail.text(username, siteUrl), WelcomeEmail.html(username, siteUrl));
    }

    public void sendPhoneOtp(String phoneNumber, String otp) {
        if (twilioAccountSid.isBlank() || twilioAuthToken.isBlank() || twilioFromNumber.isBlank()) {
            throw new IllegalStateException("SMS verification is not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM_NUMBER.");
        }
        if (twilioInitialized.compareAndSet(false, true)) {
            Twilio.init(twilioAccountSid, twilioAuthToken);
        }
        Message.creator(new PhoneNumber(phoneNumber), new PhoneNumber(twilioFromNumber),
            "Your Foliocraft verification code is " + otp + ". It expires in 10 minutes. Do not share this code.")
            .create();
    }
}
