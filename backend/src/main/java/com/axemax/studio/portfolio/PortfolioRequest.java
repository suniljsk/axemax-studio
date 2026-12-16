package com.axemax.studio.portfolio;

import com.axemax.studio.web.FieldRules;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.YearMonth;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Everything the portfolio builder saves. Every field is required and format-checked. */
public record PortfolioRequest(
    @NotBlank(message = "Full name is required") @Size(min = 2, max = 80, message = "Full name must be 2–80 characters")
    @jakarta.validation.constraints.Pattern(regexp = FieldRules.PERSON_NAME, message = "Full name may only contain letters, spaces, dots, apostrophes or hyphens") String name,
    @NotBlank(message = "Professional title is required") @Size(min = 2, max = 100, message = "Professional title must be 2–100 characters")
    @jakarta.validation.constraints.Pattern(regexp = FieldRules.HAS_LETTER, message = "Professional title must contain letters") String role,
    @NotBlank(message = "Email is required") @Size(max = 254) @jakarta.validation.constraints.Pattern(regexp = FieldRules.EMAIL, message = "Enter a valid email, e.g. name@example.com") String email,
    @NotBlank(message = "Phone number is required") @jakarta.validation.constraints.Pattern(regexp = FieldRules.PHONE, message = "Use international format with country code, e.g. +919876543210") String phone,
    @NotBlank(message = "Location is required") @jakarta.validation.constraints.Pattern(regexp = FieldRules.LOCATION, message = "Use letters, spaces and commas, e.g. Chennai, India") String location,
    @NotBlank(message = "Website URL is required") @Size(max = 500) @jakarta.validation.constraints.Pattern(regexp = FieldRules.URL, message = "Website must be a full URL starting with https://") String website,
    @NotBlank(message = "LinkedIn URL is required") @jakarta.validation.constraints.Pattern(regexp = FieldRules.LINKEDIN, message = "Use your LinkedIn profile link, e.g. https://www.linkedin.com/in/your-name") String linkedin,
    @NotBlank(message = "GitHub URL is required") @jakarta.validation.constraints.Pattern(regexp = FieldRules.GITHUB, message = "Use your GitHub profile link, e.g. https://github.com/your-username") String github,
    @NotBlank(message = "Professional summary is required") @Size(min = 50, max = 1000, message = "Professional summary must be 50–1000 characters") String summary,
    @NotBlank(message = "Skills are required") @jakarta.validation.constraints.Pattern(regexp = FieldRules.SKILLS, message = "Add 3–30 skills separated by commas, each up to 40 characters") String skills,
    @NotBlank(message = "Education is required") @Size(min = 10, max = 1000, message = "Education must be 10–1000 characters") String education,
    @NotBlank(message = "Certifications are required") @Size(min = 5, max = 1000, message = "Certifications must be 5–1000 characters") String certifications,
    @NotBlank(message = "Template is required") @jakarta.validation.constraints.Pattern(regexp = "modern|minimal|developer", message = "Unknown template") String template,
    @NotEmpty(message = "Add at least one project") @Size(max = 10, message = "Add at most 10 projects") List<@Valid ProjectItem> projects,
    @NotEmpty(message = "Add at least one experience entry") @Size(max = 15, message = "Add at most 15 experience entries") List<@Valid ExperienceItem> experience) {

    public record ProjectItem(
        @NotBlank(message = "Project name is required") @Size(min = 2, max = 100, message = "Project name must be 2–100 characters") String name,
        @NotBlank(message = "Project description is required") @Size(min = 30, max = 1000, message = "Project description must be 30–1000 characters") String description,
        @NotBlank(message = "Technologies are required") @jakarta.validation.constraints.Pattern(regexp = FieldRules.TECH_LIST, message = "List 1–15 technologies separated by commas") String technologies,
        @NotBlank(message = "Project link is required") @Size(max = 500) @jakarta.validation.constraints.Pattern(regexp = FieldRules.URL, message = "Project link must be a full URL starting with https://") String link) {}

    public record ExperienceItem(
        @NotBlank(message = "Job title is required") @Size(min = 2, max = 100, message = "Job title must be 2–100 characters")
        @jakarta.validation.constraints.Pattern(regexp = FieldRules.HAS_LETTER, message = "Job title must contain letters") String role,
        @NotBlank(message = "Company is required") @Size(min = 2, max = 100, message = "Company must be 2–100 characters") String company,
        @NotBlank(message = "Dates are required") @jakarta.validation.constraints.Pattern(regexp = FieldRules.DATE_RANGE, message = "Use the format Jan 2022 – Present or Jan 2020 – Mar 2022") String dates,
        @NotBlank(message = "Experience details are required") @Size(min = 30, max = 2000, message = "Experience details must be 30–2000 characters") String details) {

        private static final Pattern RANGE = Pattern.compile(FieldRules.DATE_RANGE);
        private static final List<String> MONTHS = List.of("jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec");

        /** Start not in the future, end after start and not in the future. Format errors are reported by @Pattern. */
        @JsonIgnore
        @AssertTrue(message = "Dates must be in order and not in the future")
        public boolean isDateRangeValid() {
            if (dates == null) return true;
            Matcher m = RANGE.matcher(dates.trim());
            if (!m.matches()) return true;
            YearMonth now = YearMonth.now();
            YearMonth start = YearMonth.of(Integer.parseInt(m.group(2)), MONTHS.indexOf(m.group(1).toLowerCase(Locale.ROOT)) + 1);
            if (start.getYear() < 1960 || start.isAfter(now)) return false;
            if (m.group(3) == null) return true;
            YearMonth end = YearMonth.of(Integer.parseInt(m.group(4)), MONTHS.indexOf(m.group(3).toLowerCase(Locale.ROOT)) + 1);
            return !end.isBefore(start) && !end.isAfter(now);
        }
    }
}
