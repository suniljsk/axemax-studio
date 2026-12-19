package com.axemax.studio.admin;

import com.axemax.studio.auth.AccountNotificationService;
import com.axemax.studio.auth.EmailGateway;
import com.axemax.studio.auth.UserAccount;
import com.axemax.studio.auth.UserAccountRepository;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class AdminWelcomeControllerTest {
    private final UserAccountRepository users = mock(UserAccountRepository.class);
    private final AccountNotificationService notifications = mock(AccountNotificationService.class);
    private final EmailGateway email = mock(EmailGateway.class);
    private final AdminWelcomeController controller = new AdminWelcomeController(users, notifications, email);

    @Test
    void refusesWhenEmailIsNotConfigured() {
        when(email.usesApi()).thenReturn(false);
        assertThatThrownBy(controller::sendMissed).isInstanceOf(ResponseStatusException.class)
            .hasMessageContaining("BREVO_API_KEY");
        verifyNoInteractions(notifications);
    }

    @Test
    void sendsToEveryoneWhoMissedItAndMarksOnlySuccesses() {
        when(email.usesApi()).thenReturn(true);
        UserAccount ok = new UserAccount("asha", "asha@example.com", "+919800000001", "x");
        UserAccount bad = new UserAccount("ravi", "ravi@example.com", "+919800000002", "x");
        when(users.findByWelcomeEmailSentFalseOrderByCreatedAtAsc()).thenReturn(List.of(ok, bad));
        doThrow(new IllegalStateException("rejected")).when(notifications).sendWelcomeEmail(eq("ravi@example.com"), anyString());

        var result = controller.sendMissed();

        assertThat(result.sent()).isEqualTo(1);
        assertThat(result.failedUsers()).containsExactly("ravi");
        assertThat(ok.isWelcomeEmailSent()).isTrue();
        assertThat(ok.getWelcomeEmailSentAt()).isNotNull();
        assertThat(bad.isWelcomeEmailSent()).isFalse();
        verify(users).save(ok);
        verify(users, never()).save(bad);
    }

    @Test
    void reportsWhenNobodyIsWaiting() {
        when(email.usesApi()).thenReturn(true);
        when(users.findByWelcomeEmailSentFalseOrderByCreatedAtAsc()).thenReturn(List.of());
        assertThat(controller.sendMissed().message()).contains("already received");
    }
}
