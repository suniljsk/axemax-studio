package com.axemax.studio.portfolio;

import com.axemax.studio.auth.UserAccount;
import com.axemax.studio.auth.UserAccountRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;

/** Save and load the signed-in user's portfolio. */
@RestController
@RequestMapping("/api/v1/user/portfolio")
public class PortfolioController {
    private final UserPortfolioRepository portfolios;
    private final UserAccountRepository users;
    private final ObjectMapper json;

    public PortfolioController(UserPortfolioRepository portfolios, UserAccountRepository users, ObjectMapper json) {
        this.portfolios = portfolios; this.users = users; this.json = json;
    }

    @GetMapping
    public PortfolioResponse get(Authentication auth) {
        UserPortfolio saved = portfolios.findByUserId(currentUser(auth).getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No saved portfolio yet."));
        return toResponse(saved);
    }

    @PutMapping
    @Transactional
    public PortfolioResponse save(@Valid @RequestBody PortfolioRequest request, Authentication auth) {
        Long userId = currentUser(auth).getId();
        String data;
        try { data = json.writeValueAsString(request); }
        catch (JsonProcessingException e) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Portfolio could not be read."); }
        UserPortfolio portfolio = portfolios.findByUserId(userId).orElseGet(() -> new UserPortfolio(userId, data));
        portfolio.setData(data);
        return toResponse(portfolios.saveAndFlush(portfolio));
    }

    private UserAccount currentUser(Authentication auth) {
        return users.findByEmailIgnoreCase(auth.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in again."));
    }

    private PortfolioResponse toResponse(UserPortfolio p) {
        try { return new PortfolioResponse(json.readValue(p.getData(), PortfolioRequest.class), p.getUpdatedAt()); }
        catch (JsonProcessingException e) { throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Saved portfolio is unreadable."); }
    }

    public record PortfolioResponse(PortfolioRequest portfolio, Instant updatedAt) {}
}
