package com.axemax.studio.portfolio;

import com.axemax.studio.auth.UserAuthController;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import static org.junit.jupiter.api.Assertions.*;

class PortfolioRequestValidationTest {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    private static final String SUMMARY = "Full-stack developer with five years of Spring Boot and React experience.";

    private PortfolioRequest with(String name, String email, String phone, String linkedin, String skills, String dates) {
        return new PortfolioRequest(name, "Full-stack developer", email, phone, "Chennai, India",
            "https://suniljsk.github.io", linkedin, "https://github.com/suniljsk",
            SUMMARY, skills, "B.E. Computer Science, 2019", "AWS Certified", "modern",
            List.of(new PortfolioRequest.ProjectItem("Steward Connects", "Advisory workflow platform for account opening.", "Java, React", "https://example.com")),
            List.of(new PortfolioRequest.ExperienceItem("Senior Software Engineer", "Incedo", dates, "Built multi-stage workflow forms and REST APIs.")));
    }

    private PortfolioRequest valid() {
        return with("Sunil Kumar", "sunil@example.com", "+919876543210", "https://www.linkedin.com/in/sunil17071998", "Java, Spring Boot, React", "Jan 2022 – Present");
    }

    private <T> Set<String> invalid(T r) {
        return validator.validate(r).stream().map(v -> v.getPropertyPath().toString()).collect(Collectors.toSet());
    }

    @Test void completePortfolioIsValid() { assertEquals(Set.of(), invalid(valid())); }

    @Test void everyTopLevelFieldIsRequired() {
        Set<String> f = invalid(new PortfolioRequest("", " ", "", "", "", "", "", "", "", "", "", "", "", List.of(), List.of()));
        for (String k : List.of("name", "role", "email", "phone", "location", "website", "linkedin", "github",
                "summary", "skills", "education", "certifications", "template", "projects", "experience"))
            assertTrue(f.contains(k), k + " should be required");
    }

    @Test void formatsAreChecked() {
        assertTrue(invalid(with("Sunil123", "sunil@example.com", "+919876543210", "https://www.linkedin.com/in/sunil", "Java, Spring, React", "Jan 2022 – Present")).contains("name"));
        assertTrue(invalid(with("Sunil Kumar", "sunil@example", "+919876543210", "https://www.linkedin.com/in/sunil", "Java, Spring, React", "Jan 2022 – Present")).contains("email"));
        assertTrue(invalid(with("Sunil Kumar", "sunil@example.com", "9876543210", "https://www.linkedin.com/in/sunil", "Java, Spring, React", "Jan 2022 – Present")).contains("phone"));
        assertTrue(invalid(with("Sunil Kumar", "sunil@example.com", "+919876543210", "https://example.com/sunil", "Java, Spring, React", "Jan 2022 – Present")).contains("linkedin"));
        assertTrue(invalid(with("Sunil Kumar", "sunil@example.com", "+919876543210", "https://www.linkedin.com/in/sunil", "Java, React", "Jan 2022 – Present")).contains("skills"));
    }

    @Test void indianNumbersNeedTenDigitsStartingSixToNine() {
        assertTrue(invalid(with("Sunil Kumar", "a@b.co", "+915876543210", "https://www.linkedin.com/in/sunil", "A, B, C", "Jan 2022 – Present")).contains("phone"));
        assertTrue(invalid(with("Sunil Kumar", "a@b.co", "+9198765432", "https://www.linkedin.com/in/sunil", "A, B, C", "Jan 2022 – Present")).contains("phone"));
        assertFalse(invalid(with("Sunil Kumar", "a@b.co", "+14155550132", "https://www.linkedin.com/in/sunil", "A, B, C", "Jan 2022 – Present")).contains("phone"));
    }

    @Test void datesMustUseFormatAndOrder() {
        assertTrue(invalid(with("Sunil Kumar", "a@b.co", "+919876543210", "https://www.linkedin.com/in/sunil", "A, B, C", "2022 - now")).contains("experience[0].dates"));
        assertTrue(invalid(with("Sunil Kumar", "a@b.co", "+919876543210", "https://www.linkedin.com/in/sunil", "A, B, C", "Mar 2023 – Jan 2022")).contains("experience[0].dateRangeValid"));
        assertTrue(invalid(with("Sunil Kumar", "a@b.co", "+919876543210", "https://www.linkedin.com/in/sunil", "A, B, C", "Jan 2999 – Present")).contains("experience[0].dateRangeValid"));
        assertEquals(Set.of(), invalid(with("Sunil Kumar", "a@b.co", "+919876543210", "https://www.linkedin.com/in/sunil", "A, B, C", "Jan 2020 - Mar 2022")));
    }

    @Test void registrationPasswordNeedsStrength() {
        var weak = new UserAuthController.RegisterRequest("sunil", "a@b.co", "+919876543210", "password123", "password123");
        assertTrue(invalid(weak).contains("password"));
        var badUser = new UserAuthController.RegisterRequest("1sunil", "a@b.co", "+919876543210", "Str0ng!Pass", "Str0ng!Pass");
        assertTrue(invalid(badUser).contains("username"));
        var ok = new UserAuthController.RegisterRequest("sunil_k", "a@b.co", "+919876543210", "Str0ng!Pass", "Str0ng!Pass");
        assertEquals(Set.of(), invalid(ok));
    }
}
