package com.axemax.studio.portfolio;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import static org.junit.jupiter.api.Assertions.*;

class PortfolioRequestValidationTest {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    private PortfolioRequest valid() {
        return new PortfolioRequest("Sunil Kumar", "Full-stack developer", "sunil@example.com", "+91 98765 43210", "Chennai, India",
            "https://suniljsk.github.io", "https://www.linkedin.com/in/example", "https://github.com/suniljsk",
            "Summary", "Java, React", "B.E. Computer Science", "AWS Certified", "modern",
            List.of(new PortfolioRequest.ProjectItem("Project", "Description", "Java", "https://example.com")),
            List.of(new PortfolioRequest.ExperienceItem("Engineer", "Company", "2022 - Present", "Built things")));
    }

    private Set<String> invalidFields(PortfolioRequest r) {
        return validator.validate(r).stream().map(v -> v.getPropertyPath().toString()).collect(Collectors.toSet());
    }

    @Test void completePortfolioIsValid() {
        assertTrue(invalidFields(valid()).isEmpty());
    }

    @Test void everyTopLevelFieldIsRequired() {
        PortfolioRequest blank = new PortfolioRequest("", " ", "", "", "", "", "", "", "", "", "", "", "", List.of(), List.of());
        Set<String> fields = invalidFields(blank);
        for (String f : List.of("name", "role", "email", "phone", "location", "website", "linkedin", "github",
                "summary", "skills", "education", "certifications", "template", "projects", "experience")) {
            assertTrue(fields.contains(f), f + " should be required");
        }
    }

    @Test void nestedEntriesAreRequiredAndUrlsChecked() {
        PortfolioRequest p = valid();
        PortfolioRequest bad = new PortfolioRequest(p.name(), p.role(), "not-an-email", p.phone(), p.location(), "example.com",
            p.linkedin(), p.github(), p.summary(), p.skills(), p.education(), p.certifications(), p.template(),
            List.of(new PortfolioRequest.ProjectItem("", "", "", "ftp://x")),
            List.of(new PortfolioRequest.ExperienceItem("", "", "", "")));
        Set<String> fields = invalidFields(bad);
        assertTrue(fields.containsAll(Set.of("email", "website", "projects[0].name", "projects[0].link", "experience[0].company")), fields.toString());
    }
}
