package com.axemax.studio.portfolio;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;

/** Anyone can read a portfolio its owner has published. */
@RestController
@RequestMapping("/api/v1/public/portfolios")
public class PublicPortfolioController {
    private final UserPortfolioRepository portfolios;
    private final ObjectMapper json;

    public PublicPortfolioController(UserPortfolioRepository portfolios, ObjectMapper json) { this.portfolios = portfolios; this.json = json; }

    public record PublicView(String slug, String title, Instant updatedAt, JsonNode data) {}

    @GetMapping("/{slug}")
    public PublicView get(@PathVariable String slug) {
        UserPortfolio p = portfolios.findBySlugIgnoreCaseAndPublishedTrue(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "This portfolio isn't published."));
        try {
            JsonNode data = json.readTree(p.getData());
            if (data instanceof ObjectNode o) o.remove("phone");   // keep the phone number off the public page
            return new PublicView(p.getSlug(), p.getTitle(), p.getUpdatedAt(), data);
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Portfolio is unreadable.");
        }
    }
}
