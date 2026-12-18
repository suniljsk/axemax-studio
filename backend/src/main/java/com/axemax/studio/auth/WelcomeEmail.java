package com.axemax.studio.auth;

import org.springframework.web.util.HtmlUtils;

/** Text and HTML bodies of the Foliocraft welcome email. */
final class WelcomeEmail {
    static final String SUBJECT = "Welcome to Foliocraft!";

    private WelcomeEmail() {}

    static String text(String username, String siteUrl) {
        return "Hi " + username + ",\n\n"
            + "Welcome to Foliocraft! Your account is ready.\n\n"
            + "Here's how to get started:\n"
            + "1. Sign in at " + siteUrl + "\n"
            + "2. Open the portfolio builder and add your profile, experience and projects\n"
            + "3. Save it to your account and download a polished PDF\n\n"
            + "If you didn't create this account, you can ignore this email.\n\n"
            + "Happy building,\nSunil Kumar\nFoliocraft";
    }

    static String html(String username, String siteUrl) {
        String name = HtmlUtils.htmlEscape(username);
        String url = HtmlUtils.htmlEscape(siteUrl);
        return """
            <!DOCTYPE html>
            <html><body style="margin:0;padding:0;background:#f4f5f9;font-family:Inter,Segoe UI,Arial,sans-serif;color:#141826">
            <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="background:#f4f5f9;padding:32px 12px">
            <tr><td align="center">
            <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e3e6ef">
              <tr><td style="background:#070a12;padding:26px 32px">
                <span style="display:inline-block;width:34px;height:34px;border-radius:9px;background:#4f7cff;color:#fff;font-weight:800;font-size:18px;line-height:34px;text-align:center;vertical-align:middle">f</span>
                <span style="font-size:22px;font-weight:700;color:#eef1f8;vertical-align:middle;margin-left:8px;letter-spacing:-0.5px">folio<span style="color:#7c9cff">craft</span></span>
              </td></tr>
              <tr><td style="padding:32px">
                <h1 style="margin:0 0 12px;font-size:26px;line-height:1.25;letter-spacing:-0.5px">Welcome aboard, %s!</h1>
                <p style="margin:0 0 20px;font-size:16px;line-height:1.6;color:#4a5068">Your Foliocraft account is ready. Here's how to get started:</p>
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 26px;font-size:15px;line-height:1.6;color:#141826">
                  <tr><td style="padding:4px 10px 4px 0;color:#3d63f0;font-weight:700">1</td><td>Sign in to your account</td></tr>
                  <tr><td style="padding:4px 10px 4px 0;color:#3d63f0;font-weight:700">2</td><td>Add your profile, experience and projects in the builder</td></tr>
                  <tr><td style="padding:4px 10px 4px 0;color:#3d63f0;font-weight:700">3</td><td>Save it and download a polished PDF</td></tr>
                </table>
                <a href="%s" style="display:inline-block;background:#3d63f0;color:#ffffff;text-decoration:none;font-weight:600;font-size:16px;padding:13px 26px;border-radius:999px">Open Foliocraft</a>
                <p style="margin:28px 0 0;font-size:13px;line-height:1.6;color:#7a8099">If you didn't create this account, you can ignore this email.</p>
              </td></tr>
              <tr><td style="padding:18px 32px;background:#f8f9fc;border-top:1px solid #e3e6ef;font-size:12px;color:#7a8099">Foliocraft · Portfolios, carefully made</td></tr>
            </table>
            </td></tr></table>
            </body></html>
            """.formatted(name, url);
    }
}
