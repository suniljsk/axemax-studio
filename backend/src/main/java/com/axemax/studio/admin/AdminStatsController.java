package com.axemax.studio.admin;

import com.axemax.studio.auth.EmailGateway;
import com.axemax.studio.auth.UserAccount;
import com.axemax.studio.auth.UserAccountRepository;
import com.axemax.studio.portfolio.UserPortfolio;
import com.axemax.studio.portfolio.UserPortfolioRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/** Usage numbers for the admin dashboard: who signed up and what they built. Admin role only. */
@RestController
@RequestMapping("/api/v1/admin/stats")
public class AdminStatsController {
    private final UserAccountRepository users;
    private final UserPortfolioRepository portfolios;
    private final EmailGateway email;

    public AdminStatsController(UserAccountRepository users, UserPortfolioRepository portfolios, EmailGateway email) {
        this.users = users; this.portfolios = portfolios; this.email = email;
    }

    public record Totals(long users, long newUsersLast7Days, long activeUsers, long portfolios, long published, long downloads) {}
    public record DayCount(String date, long count) {}
    public record UserRow(Long id, String username, String email, Instant joinedAt, int portfolios, int published, int downloads, Instant lastActiveAt, String publicSlug, boolean welcomeSent, Instant welcomeSentAt) {}
    public record Stats(Totals totals, List<DayCount> signupsLast30Days, List<UserRow> users, boolean emailReady) {}

    @GetMapping
    public Stats stats() {
        List<UserAccount> all = users.findAll();
        Map<Long, List<UserPortfolio>> byUser = portfolios.findAll().stream().collect(Collectors.groupingBy(UserPortfolio::getUserId));
        Instant weekAgo = Instant.now().minus(7, ChronoUnit.DAYS);

        List<UserRow> rows = all.stream().map(u -> {
            List<UserPortfolio> ps = byUser.getOrDefault(u.getId(), List.of());
            Instant last = ps.stream().map(UserPortfolio::getUpdatedAt).filter(Objects::nonNull).max(Comparator.naturalOrder()).orElse(u.getCreatedAt());
            String slug = ps.stream().filter(UserPortfolio::isPublished).map(UserPortfolio::getSlug).filter(Objects::nonNull).findFirst().orElse(null);
            return new UserRow(u.getId(), u.getUsername(), u.getEmail(), u.getCreatedAt(), ps.size(),
                (int) ps.stream().filter(UserPortfolio::isPublished).count(), ps.stream().mapToInt(UserPortfolio::getDownloads).sum(), last, slug,
                u.isWelcomeEmailSent(), u.getWelcomeEmailSentAt());
        }).sorted(Comparator.comparing(UserRow::joinedAt, Comparator.nullsLast(Comparator.reverseOrder()))).toList();

        long newUsers = all.stream().filter(u -> u.getCreatedAt() != null && u.getCreatedAt().isAfter(weekAgo)).count();
        long active = rows.stream().filter(r -> r.portfolios() > 0).count();
        long totalPortfolios = byUser.values().stream().mapToLong(List::size).sum();
        long published = rows.stream().mapToLong(UserRow::published).sum();
        long downloads = rows.stream().mapToLong(UserRow::downloads).sum();

        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        Map<LocalDate, Long> perDay = all.stream().filter(u -> u.getCreatedAt() != null)
            .collect(Collectors.groupingBy(u -> LocalDate.ofInstant(u.getCreatedAt(), ZoneOffset.UTC), Collectors.counting()));
        List<DayCount> days = new ArrayList<>();
        for (int i = 29; i >= 0; i--) { LocalDate d = today.minusDays(i); days.add(new DayCount(d.toString(), perDay.getOrDefault(d, 0L))); }

        return new Stats(new Totals(all.size(), newUsers, active, totalPortfolios, published, downloads), days, rows, email.usesApi());
    }
}
