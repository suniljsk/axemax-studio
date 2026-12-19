package com.axemax.studio.portfolio;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class PublishRulesTest {
    private final ObjectMapper json = new ObjectMapper();

    private static final String VALID = """
        {"name":"Sunil Kumar","role":"Senior Software Engineer","email":"sunil@example.com","location":"Chennai, India",
         "summary":"Full-stack developer with five years of experience building secure web apps with Java and React.",
         "website":"https://suniljsk.github.io","linkedin":"","github":"https://github.com/suniljsk",
         "skills":["Java","Spring Boot","React"],
         "experience":[{"company":"NTT DATA","role":"Senior Engineer","start":"2024-05","end":"","current":true,
                        "details":"Building integration services with Spring Boot and Kafka for banking clients."}],
         "projects":[{"name":"Foliocraft","description":"A portfolio builder with live preview, PDF export and public links.","link":"https://suniljsk.github.io/axemax-studio/","github":""}],
         "education":[{"degree":"MCA","institution":"Vellore Institute of Technology","start":"2019","end":"2021","grade":"8.5 CGPA"}]}
        """;

    @Test
    void completePortfolioCanBePublished() throws Exception {
        assertThat(PublishRules.check(json.readTree(VALID))).isEmpty();
    }

    @Test
    void emptyDraftListsTheMissingEssentials() throws Exception {
        Map<String, String> e = PublishRules.check(json.readTree("{}"));
        assertThat(e).containsKeys("name", "role", "email", "summary", "skills", "experience", "projects", "education");
        assertThat(e.get("name")).isEqualTo("Full name is required");
    }

    @Test
    void badFormatsAreReportedPerField() throws Exception {
        String bad = VALID.replace("sunil@example.com", "sunil@").replace("\"current\":true", "\"current\":false")
            .replace("https://github.com/suniljsk", "github.com/suniljsk");
        Map<String, String> e = PublishRules.check(json.readTree(bad));
        assertThat(e).containsEntry("email", "Enter a valid email, e.g. name@example.com")
            .containsEntry("experience.0.end", "End date is required")
            .containsKey("github");
    }

    @Test
    void endBeforeStartIsRejected() throws Exception {
        String bad = VALID.replace("\"end\":\"\",\"current\":true", "\"end\":\"2023-01\",\"current\":false");
        assertThat(PublishRules.check(json.readTree(bad))).containsEntry("experience.0.end", "End date must be after the start date");
    }
}
