package com.axemax.studio.web;

/** Regex rules shared by request records; the web and mobile apps use the same rules (validation.ts). */
public final class FieldRules {
    private FieldRules() {}
    public static final String PERSON_NAME = "^\\p{L}[\\p{L} .'-]{1,79}$";
    public static final String HAS_LETTER = "(?s).*\\p{L}.*";
    public static final String LOCATION = "^\\p{L}[\\p{L} .,'-]{1,99}$";
    public static final String EMAIL = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}$";
    /** E.164; Indian (+91) numbers must be 10 digits starting with 6–9. */
    public static final String PHONE = "^(?:\\+91[6-9]\\d{9}|\\+(?!91)[1-9]\\d{7,14})$";
    public static final String URL = "^https?://([A-Za-z0-9-]+\\.)+[A-Za-z]{2,}(:\\d{1,5})?(/\\S*)?$";
    public static final String OPTIONAL_URL = "^$|" + URL;
    public static final String LINKEDIN = "^https://(www\\.)?linkedin\\.com/in/[A-Za-z0-9_-]{3,100}/?$";
    public static final String GITHUB = "^https://(www\\.)?github\\.com/[A-Za-z0-9][A-Za-z0-9-]{0,38}/?$";
    public static final String USERNAME = "^[A-Za-z][A-Za-z0-9_.-]{2,29}$";
    public static final String PASSWORD = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s])\\S{10,72}$";
    public static final String OTP = "^\\d{6}$";
    public static final String SLUG = "^[a-z0-9]+(?:-[a-z0-9]+)*$";
    /** 3–30 comma-separated items of up to 40 characters. */
    public static final String SKILLS = "^\\s*[^,]{1,40}(\\s*,\\s*[^,]{1,40}){2,29}\\s*$";
    /** 1–15 comma-separated items of up to 40 characters. */
    public static final String TECH_LIST = "^\\s*[^,]{1,40}(\\s*,\\s*[^,]{1,40}){0,14}\\s*$";
    /** "Jan 2022 – Present" or "Jan 2020 - Mar 2022". */
    public static final String DATE_RANGE = "^(?i)(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec) (\\d{4}) [–-] (?:(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec) (\\d{4})|Present)$";
}
