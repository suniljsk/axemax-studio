package com.axemax.studio.portfolio;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "user_portfolios")
public class UserPortfolio {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "user_id", nullable = false) private Long userId;
    @Column(nullable = false, length = 80) private String title;
    @Column(length = 80) private String slug;
    @Column(nullable = false) private boolean published;
    @Column(nullable = false) private int downloads;
    @Column(nullable = false, columnDefinition = "text") private String data;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;
    @Column(name = "updated_at", nullable = false) private Instant updatedAt;

    protected UserPortfolio() {}
    public UserPortfolio(Long userId, String title, String data) { this.userId = userId; this.title = title; this.data = data; }

    @PrePersist void onCreate() { createdAt = updatedAt = Instant.now(); }
    @PreUpdate void onUpdate() { updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public boolean isPublished() { return published; }
    public int getDownloads() { return downloads; }
    public String getData() { return data; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setTitle(String title) { this.title = title; }
    public void setData(String data) { this.data = data; }
    public void setSlug(String slug) { this.slug = slug; }
    public void setPublished(boolean published) { this.published = published; }
    public void countDownload() { this.downloads++; }
}
