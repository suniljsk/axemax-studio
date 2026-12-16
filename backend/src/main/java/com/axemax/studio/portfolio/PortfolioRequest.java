package com.axemax.studio.portfolio;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

/** Everything the portfolio builder saves. Every field is required. */
public record PortfolioRequest(
    @NotBlank(message = "Full name is required") @Size(max = 120) String name,
    @NotBlank(message = "Professional title is required") @Size(max = 160) String role,
    @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") @Size(max = 255) String email,
    @NotBlank(message = "Phone is required") @Pattern(regexp = "^\\+?[0-9 ()-]{7,20}$", message = "Enter a valid phone number") String phone,
    @NotBlank(message = "Location is required") @Size(max = 120) String location,
    @NotBlank(message = "Website is required") @Pattern(regexp = URL, message = "Website must start with http:// or https://") @Size(max = 500) String website,
    @NotBlank(message = "LinkedIn URL is required") @Pattern(regexp = URL, message = "LinkedIn URL must start with http:// or https://") @Size(max = 500) String linkedin,
    @NotBlank(message = "GitHub URL is required") @Pattern(regexp = URL, message = "GitHub URL must start with http:// or https://") @Size(max = 500) String github,
    @NotBlank(message = "Professional summary is required") @Size(max = 3000) String summary,
    @NotBlank(message = "Skills are required") @Size(max = 2000) String skills,
    @NotBlank(message = "Education is required") @Size(max = 3000) String education,
    @NotBlank(message = "Certifications are required") @Size(max = 3000) String certifications,
    @NotBlank(message = "Template is required") @Pattern(regexp = "modern|minimal|developer", message = "Unknown template") String template,
    @NotEmpty(message = "Add at least one project") @Size(max = 20) List<@Valid ProjectItem> projects,
    @NotEmpty(message = "Add at least one experience entry") @Size(max = 20) List<@Valid ExperienceItem> experience) {

    static final String URL = "^https?://\\S+$";

    public record ProjectItem(
        @NotBlank(message = "Project name is required") @Size(max = 160) String name,
        @NotBlank(message = "Project description is required") @Size(max = 2000) String description,
        @NotBlank(message = "Project technologies are required") @Size(max = 500) String technologies,
        @NotBlank(message = "Project link is required") @Pattern(regexp = URL, message = "Project link must start with http:// or https://") @Size(max = 500) String link) {}

    public record ExperienceItem(
        @NotBlank(message = "Job title is required") @Size(max = 160) String role,
        @NotBlank(message = "Company is required") @Size(max = 160) String company,
        @NotBlank(message = "Dates are required") @Size(max = 80) String dates,
        @NotBlank(message = "Experience details are required") @Size(max = 3000) String details) {}
}
