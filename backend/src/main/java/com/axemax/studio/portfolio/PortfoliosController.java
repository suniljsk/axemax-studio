package com.axemax.studio.portfolio;

import com.axemax.studio.auth.UserAccount;
import com.axemax.studio.auth.UserAccountRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/** The signed-in user's portfolios: list, create, edit (drafts save in any state), publish, delete. */
@RestController
@RequestMapping("/api/v1/user/portfolios")
public class PortfoliosController {
    static final int MAX_DATA_CHARS = 3_000_000;   // room for a profile photo and a few project images
    static final int MAX_PORTFOLIOS = 20;

    private final UserPortfolioRepository portfolios;
    private final UserAccountRepository users;
    private final ObjectMapper json;

    public PortfoliosController(UserPortfolioRepository portfolios, UserAccountRepository users, ObjectMapper json) {
        this.portfolios = portfolios; this.users = users; this.json = json;
    }

    public record Summary(Long id, String title, String slug, boolean published, int downloads, Instant createdAt, Instant updatedAt, JsonNode data) {}
    public record SaveRequest(String title, JsonNode data) {}

    @GetMapping
    public List<Summary> list(Authentication auth) {
        return portfolios.findByUserIdOrderByUpdatedAtDesc(user(auth).getId()).stream().map(this::view).toList();
    }

    @GetMapping("/{id}")
    public Summary get(@PathVariable Long id, Authentication auth) { return view(owned(id, auth)); }

    @PostMapping
    @Transactional
    public ResponseEntity<Summary> create(@RequestBody(required = false) SaveRequest req, Authentication auth) {
        UserAccount u = user(auth);
        if (portfolios.countByUserId(u.getId()) >= MAX_PORTFOLIOS) throw bad("You can keep up to " + MAX_PORTFOLIOS + " portfolios. Delete one to add another.");
        String title = title(req == null ? null : req.title(), "My Portfolio");
        String data = data(req == null ? null : req.data());
        return ResponseEntity.status(HttpStatus.CREATED).body(view(portfolios.saveAndFlush(new UserPortfolio(u.getId(), title, data))));
    }

    @PutMapping("/{id}")
    @Transactional
    public Summary save(@PathVariable Long id, @RequestBody SaveRequest req, Authentication auth) {
        UserPortfolio p = owned(id, auth);
        if (req.title() != null) p.setTitle(title(req.title(), p.getTitle()));
        if (req.data() != null) p.setData(data(req.data()));
        return view(portfolios.saveAndFlush(p));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        portfolios.delete(owned(id, auth));
        return ResponseEntity.noContent().build();
    }

    /** Publishing needs the essentials filled in; returns { message, fields } like other forms when not. */
    @PostMapping("/{id}/publish")
    @Transactional
    public ResponseEntity<?> publish(@PathVariable Long id, Authentication auth) {
        UserAccount u = user(auth);
        UserPortfolio p = owned(id, auth);
        Map<String, String> problems = PublishRules.check(tree(p.getData()));
        if (!problems.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Fill in the highlighted fields before publishing.", "fields", problems));
        }
        if (p.getSlug() == null) p.setSlug(freeSlug(u.getUsername(), p.getId()));
        p.setPublished(true);
        return ResponseEntity.ok(view(portfolios.saveAndFlush(p)));
    }

    @PostMapping("/{id}/unpublish")
    @Transactional
    public Summary unpublish(@PathVariable Long id, Authentication auth) {
        UserPortfolio p = owned(id, auth);
        p.setPublished(false);
        return view(portfolios.saveAndFlush(p));
    }

    @PostMapping("/{id}/download")
    @Transactional
    public Summary download(@PathVariable Long id, Authentication auth) {
        UserPortfolio p = owned(id, auth);
        p.countDownload();
        return view(portfolios.saveAndFlush(p));
    }

    private String freeSlug(String username, Long id) {
        String base = username.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (base.isEmpty()) base = "portfolio";
        return portfolios.existsBySlugIgnoreCase(base) ? base + "-" + id : base;
    }

    private UserAccount user(Authentication auth) {
        return users.findByEmailIgnoreCase(auth.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in again."));
    }

    private UserPortfolio owned(Long id, Authentication auth) {
        return portfolios.findByIdAndUserId(id, user(auth).getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Portfolio not found."));
    }

    private static String title(String t, String fallback) {
        if (t == null || t.isBlank()) return fallback;
        String v = t.trim();
        if (v.length() > 80) throw bad("Portfolio name must be at most 80 characters.");
        return v;
    }

    private String data(JsonNode d) {
        if (d == null || d.isNull()) return "{}";
        if (!d.isObject()) throw bad("Portfolio data must be an object.");
        try {
            String s = json.writeValueAsString(d);
            if (s.length() > MAX_DATA_CHARS) throw bad("Portfolio is too large. Use smaller images.");
            return s;
        } catch (JsonProcessingException e) { throw bad("Portfolio could not be read."); }
    }

    private JsonNode tree(String s) {
        try { return json.readTree(s); }
        catch (JsonProcessingException e) { throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Saved portfolio is unreadable."); }
    }

    private Summary view(UserPortfolio p) {
        return new Summary(p.getId(), p.getTitle(), p.getSlug(), p.isPublished(), p.getDownloads(), p.getCreatedAt(), p.getUpdatedAt(), tree(p.getData()));
    }

    private static ResponseStatusException bad(String m) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, m); }
}
