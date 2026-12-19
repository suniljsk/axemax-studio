package com.axemax.studio.admin;

import com.axemax.studio.auth.AccountNotificationService;
import com.axemax.studio.auth.EmailGateway;
import com.axemax.studio.auth.UserAccount;
import com.axemax.studio.auth.UserAccountRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

/** Lets the admin (re)send the welcome email, to one user or to everyone who has not received it. Admin role only. */
@RestController
@RequestMapping("/api/v1/admin/welcome")
public class AdminWelcomeController {
    private static final Logger log = LoggerFactory.getLogger(AdminWelcomeController.class);
    static final int MAX_PER_BATCH = 200;

    private final UserAccountRepository users;
    private final AccountNotificationService notifications;
    private final EmailGateway email;

    public AdminWelcomeController(UserAccountRepository users, AccountNotificationService notifications, EmailGateway email) {
        this.users = users; this.notifications = notifications; this.email = email;
    }

    public record SendResult(int sent, int failed, List<String> failedUsers, String message) {}

    /** Resends the welcome email to one user, even if they already received it. */
    @PostMapping("/users/{id}")
    public SendResult resend(@PathVariable Long id) {
        requireMailConfigured();
        UserAccount user = users.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
        String error = trySend(user);
        if (error != null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Couldn't send to " + user.getUsername() + ": " + error);
        }
        return new SendResult(1, 0, List.of(), "Welcome email sent to " + user.getEmail() + ".");
    }

    /** Sends the welcome email to every user who has not received it yet. */
    @PostMapping("/missed")
    public SendResult sendMissed() {
        requireMailConfigured();
        List<UserAccount> pending = users.findByWelcomeEmailSentFalseOrderByCreatedAtAsc();
        int sent = 0;
        List<String> failed = new ArrayList<>();
        for (UserAccount user : pending.stream().limit(MAX_PER_BATCH).toList()) {
            if (trySend(user) == null) sent++; else failed.add(user.getUsername());
        }
        String message = pending.isEmpty() ? "Everyone has already received the welcome email."
            : failed.isEmpty() ? "Welcome email sent to " + sent + " user" + (sent == 1 ? "" : "s") + "."
            : "Sent " + sent + ", failed " + failed.size() + ". Check the Brevo sender and API key.";
        return new SendResult(sent, failed.size(), failed, message);
    }

    private void requireMailConfigured() {
        if (!email.usesApi()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Email isn't set up yet. Add BREVO_API_KEY in Render → axemax-api → Environment, then try again.");
        }
    }

    /** Returns null on success, or a short reason on failure. */
    private String trySend(UserAccount user) {
        try {
            notifications.sendWelcomeEmail(user.getEmail(), user.getUsername());
            user.markWelcomeEmailSent();
            users.save(user);
            return null;
        } catch (RuntimeException e) {
            log.warn("Admin resend of welcome email to '{}' failed: {}", user.getUsername(), e.getMessage());
            String reason = e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage();
            return reason.length() > 160 ? reason.substring(0, 160) + "…" : reason;
        }
    }
}
