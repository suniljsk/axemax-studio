package com.axemax.studio.portfolio;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "user_portfolios")
public class UserPortfolio {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "user_id", nullable = false, unique = true) private Long userId;
    @Column(nullable = false, columnDefinition = "text") private String data;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;
    @Column(name = "updated_at", nullable = false) private Instant updatedAt;

    protected UserPortfolio() {}
    public UserPortfolio(Long userId, String data) { this.userId = userId; this.data = data; }

    @PrePersist void onCreate() { createdAt = updatedAt = Instant.now(); }
    @PreUpdate void onUpdate() { updatedAt = Instant.now(); }

    public Long getUserId() { return userId; }
    public String getData() { return data; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setData(String data) { this.data = data; }
}
