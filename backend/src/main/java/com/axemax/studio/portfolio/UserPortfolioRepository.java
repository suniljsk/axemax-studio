package com.axemax.studio.portfolio;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserPortfolioRepository extends JpaRepository<UserPortfolio, Long> {
    List<UserPortfolio> findByUserIdOrderByUpdatedAtDesc(Long userId);
    Optional<UserPortfolio> findByIdAndUserId(Long id, Long userId);
    Optional<UserPortfolio> findBySlugIgnoreCaseAndPublishedTrue(String slug);
    boolean existsBySlugIgnoreCase(String slug);
    long countByUserId(Long userId);
}
