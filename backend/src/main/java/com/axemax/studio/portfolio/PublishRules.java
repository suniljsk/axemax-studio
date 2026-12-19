package com.axemax.studio.portfolio;

import com.axemax.studio.web.FieldRules;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Checks a portfolio before it goes public. Drafts can be saved in any state;
 * publishing needs the essentials filled in and in the right format.
 * Field keys match the web builder (e.g. "experience.0.company").
 */
public final class PublishRules {
    private static final Pattern EMAIL = Pattern.compile(FieldRules.EMAIL);
    private static final Pattern URL = Pattern.compile("^https?://\\S{3,}$");
    private static final Pattern MONTH = Pattern.compile("^\\d{4}-(0[1-9]|1[0-2])$");

    private PublishRules() {}

    public static Map<String, String> check(JsonNode p) {
        Map<String, String> e = new LinkedHashMap<>();
        text(p, "name", "Full name", 2, 80, e);
        text(p, "role", "Professional title", 2, 100, e);
        String email = s(p, "email");
        if (email.isEmpty()) e.put("email", "Email is required");
        else if (!EMAIL.matcher(email).matches()) e.put("email", "Enter a valid email, e.g. name@example.com");
        text(p, "location", "Location", 2, 100, e);
        text(p, "summary", "Professional summary", 50, 1000, e);
        for (String k : new String[] { "website", "linkedin", "github" }) {
            String v = s(p, k);
            if (!v.isEmpty() && !URL.matcher(v).matches()) e.put(k, "Use a full link starting with https://");
        }
        if (p.path("skills").size() < 3) e.put("skills", "Add at least 3 skills");

        JsonNode exp = p.path("experience");
        if (exp.size() == 0) e.put("experience", "Add at least one experience entry");
        for (int i = 0; i < exp.size(); i++) {
            JsonNode x = exp.get(i); String k = "experience." + i + ".";
            text(x, "company", "Company name", 2, 100, e, k);
            text(x, "role", "Job title", 2, 100, e, k);
            String start = s(x, "start"), end = s(x, "end");
            if (!MONTH.matcher(start).matches()) e.put(k + "start", "Start date is required");
            if (!x.path("current").asBoolean(false)) {
                if (!MONTH.matcher(end).matches()) e.put(k + "end", "End date is required");
                else if (MONTH.matcher(start).matches() && end.compareTo(start) < 0) e.put(k + "end", "End date must be after the start date");
            }
            text(x, "details", "Responsibilities", 30, 2000, e, k);
        }
        JsonNode proj = p.path("projects");
        if (proj.size() == 0) e.put("projects", "Add at least one project");
        for (int i = 0; i < proj.size(); i++) {
            JsonNode x = proj.get(i); String k = "projects." + i + ".";
            text(x, "name", "Project name", 2, 100, e, k);
            text(x, "description", "Description", 30, 1000, e, k);
            for (String f : new String[] { "link", "github" }) {
                String v = s(x, f);
                if (!v.isEmpty() && !URL.matcher(v).matches()) e.put(k + f, "Use a full link starting with https://");
            }
        }
        JsonNode edu = p.path("education");
        if (!edu.isArray() || edu.size() == 0) e.put("education", "Add at least one qualification");
        else for (int i = 0; i < edu.size(); i++) {
            JsonNode x = edu.get(i); String k = "education." + i + ".";
            text(x, "degree", "Degree", 2, 120, e, k);
            text(x, "institution", "Institution", 2, 120, e, k);
        }
        return e;
    }

    private static String s(JsonNode n, String f) { JsonNode v = n.path(f); return v.isTextual() ? v.asText().trim() : ""; }
    private static void text(JsonNode n, String f, String label, int min, int max, Map<String, String> e) { text(n, f, label, min, max, e, ""); }
    private static void text(JsonNode n, String f, String label, int min, int max, Map<String, String> e, String prefix) {
        String v = s(n, f);
        if (v.isEmpty()) e.put(prefix + f, label + " is required");
        else if (v.length() < min || v.length() > max) e.put(prefix + f, label + " must be " + min + "–" + max + " characters");
    }
}
