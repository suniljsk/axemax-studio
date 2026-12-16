package com.axemax.studio.project;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProjectService {
    private final ProjectRepository repository;
    public ProjectService(ProjectRepository repository) { this.repository = repository; }

    public Page<Project> publicList(int page, int size, String technology) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 50);
        var pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        if (technology != null && !technology.isBlank())
            return repository.findByStatusAndTechnologiesContainingIgnoreCase("PUBLISHED", technology.trim(), pageable);
        return repository.findByStatus("PUBLISHED", pageable);
    }

    public Project publicBySlug(String slug) {
        return repository.findBySlugAndStatus(slug, "PUBLISHED")
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
    }

    public Page<Project> adminList(int page, int size) {
        return repository.findAll(PageRequest.of(Math.max(0,page), Math.min(Math.max(1,size),50),
            Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @Transactional public Project create(ProjectRequest request) {
        if (repository.findBySlugAndStatus(request.slug(), "PUBLISHED").isPresent()
            || repository.findAll().stream().anyMatch(p -> p.getSlug().equals(request.slug()))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Slug already exists");
        }
        return repository.save(new Project(request.title(), request.slug(), request.summary(), request.description(),
            request.githubUrl(), request.demoUrl(), request.imageUrl(), request.technologies(), request.status(), request.featured()));
    }

    @Transactional public Project update(long id, ProjectRequest request) {
        Project p = repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
        repository.findAll().stream().filter(other -> !other.getId().equals(id) && other.getSlug().equals(request.slug()))
            .findAny().ifPresent(other -> { throw new ResponseStatusException(HttpStatus.CONFLICT, "Slug already exists"); });
        p.update(request.title(), request.slug(), request.summary(), request.description(), request.githubUrl(),
            request.demoUrl(), request.imageUrl(), request.technologies(), request.status(), request.featured());
        return p;
    }

    public void delete(long id) {
        if (!repository.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found");
        repository.deleteById(id);
    }

    public record ProjectRequest(
        @jakarta.validation.constraints.NotBlank(message="Title is required") @jakarta.validation.constraints.Size(min=3, max=160, message="Title must be 3–160 characters") String title,
        @jakarta.validation.constraints.NotBlank(message="Slug is required") @jakarta.validation.constraints.Size(max=180)
        @jakarta.validation.constraints.Pattern(regexp=com.axemax.studio.web.FieldRules.SLUG, message="Slug may only use lowercase letters, numbers and single hyphens") String slug,
        @jakarta.validation.constraints.NotBlank(message="Summary is required") @jakarta.validation.constraints.Size(min=20, max=320, message="Summary must be 20–320 characters") String summary,
        @jakarta.validation.constraints.NotBlank(message="Description is required") @jakarta.validation.constraints.Size(min=30, max=10000, message="Description must be 30–10000 characters") String description,
        @jakarta.validation.constraints.Size(max=500) @jakarta.validation.constraints.Pattern(regexp=com.axemax.studio.web.FieldRules.OPTIONAL_URL, message="GitHub URL must be a full URL starting with https://") String githubUrl,
        @jakarta.validation.constraints.Size(max=500) @jakarta.validation.constraints.Pattern(regexp=com.axemax.studio.web.FieldRules.OPTIONAL_URL, message="Demo URL must be a full URL starting with https://") String demoUrl,
        @jakarta.validation.constraints.Size(max=1000) @jakarta.validation.constraints.Pattern(regexp=com.axemax.studio.web.FieldRules.OPTIONAL_URL, message="Image URL must be a full URL starting with https://") String imageUrl,
        @jakarta.validation.constraints.NotBlank(message="Technologies are required")
        @jakarta.validation.constraints.Pattern(regexp=com.axemax.studio.web.FieldRules.TECH_LIST, message="List 1–15 technologies separated by commas") String technologies,
        @jakarta.validation.constraints.Pattern(regexp="DRAFT|PUBLISHED", message="Status must be DRAFT or PUBLISHED") String status,
        boolean featured
    ) {}
}
