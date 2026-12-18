package com.axemax.studio.auth;

import org.springframework.web.util.HtmlUtils;

/** Text and HTML bodies of the Foliocraft welcome email. */
final class WelcomeEmail {
    static final String SUBJECT = "Welcome to Foliocraft!";
    static final String CONTACT = "axemax.hq@gmail.com";
    static final String LINKEDIN = "https://www.linkedin.com/in/sunil17071998";

    private WelcomeEmail() {}

    static String text(String username, String siteUrl) {
        return "Hi " + username + ",\n\n"
            + "Welcome to Foliocraft! Your account is ready, and we're glad you're here.\n\n"
            + "Foliocraft helps you turn your skills, experience and projects into a clean, professional portfolio "
            + "you can share with recruiters and hiring managers.\n\n"
            + "GET STARTED IN 3 STEPS\n"
            + "1. Sign in at " + siteUrl + "\n"
            + "2. Open the portfolio builder and add your profile, experience and projects\n"
            + "3. Save it to your account and download a polished PDF\n\n"
            + "WHAT YOU CAN DO\n"
            + "- Build your portfolio with a guided, step-by-step builder\n"
            + "- Save your work securely to your account and pick up where you left off\n"
            + "- Export a recruiter-ready PDF in one click\n"
            + "- Use it on desktop or phone, in light or dark mode\n\n"
            + "TIPS FOR A STANDOUT PORTFOLIO\n"
            + "- Lead with a short headline that says what you do and what you're looking for\n"
            + "- Describe projects by impact: the problem, what you built, and the result\n"
            + "- Keep your experience recent and relevant, newest first\n"
            + "- Add links to your GitHub, LinkedIn and live projects\n\n"
            + "YOUR ACCOUNT\n"
            + "Username: " + username + "\n"
            + "Sign in with your username or email and the password you chose.\n\n"
            + "Questions or feedback? Just reply to this email or write to " + CONTACT + ".\n\n"
            + "If you didn't create this account, you can ignore this email.\n\n"
            + "Happy building,\nSunil Kumar\nCreator, Foliocraft\n" + LINKEDIN;
    }

    static String html(String username, String siteUrl) {
        String name = HtmlUtils.htmlEscape(username);
        String url = HtmlUtils.htmlEscape(siteUrl);
        String h2 = "margin:0 0 12px;font-size:13px;letter-spacing:1.2px;text-transform:uppercase;color:#3d63f0;font-weight:700";
        String li = "padding:5px 0;font-size:15px;line-height:1.55;color:#141826";
        String num = "width:30px;vertical-align:top;padding:5px 0;color:#3d63f0;font-weight:700;font-size:15px";
        String tick = "width:26px;vertical-align:top;padding:5px 0;color:#3d63f0;font-weight:700;font-size:15px";
        return """
            <!DOCTYPE html>
            <html><body style="margin:0;padding:0;background:#f4f5f9;font-family:Inter,Segoe UI,Arial,sans-serif;color:#141826">
            <div style="display:none;max-height:0;overflow:hidden">Your Foliocraft account is ready. Build your portfolio in 3 steps.</div>
            <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="background:#f4f5f9;padding:32px 12px">
            <tr><td align="center">
            <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e3e6ef">
              <tr><td style="background:#070a12;padding:26px 32px">
                <span style="display:inline-block;width:34px;height:34px;border-radius:9px;background:#4f7cff;color:#fff;font-weight:800;font-size:18px;line-height:34px;text-align:center;vertical-align:middle">f</span>
                <span style="font-size:22px;font-weight:700;color:#eef1f8;vertical-align:middle;margin-left:8px;letter-spacing:-0.5px">folio<span style="color:#7c9cff">craft</span></span>
              </td></tr>
              <tr><td style="background:#070a12;padding:6px 32px 34px">
                <h1 style="margin:0 0 10px;font-size:30px;line-height:1.2;letter-spacing:-0.8px;color:#ffffff">Welcome aboard, %1$s!</h1>
                <p style="margin:0;font-size:16px;line-height:1.6;color:#aab2c8">Your account is ready. Foliocraft helps you turn your skills, experience and projects into a clean, professional portfolio you can share with recruiters and hiring managers.</p>
              </td></tr>

              <tr><td style="padding:30px 32px 6px">
                <p style="%3$s">Get started in 3 steps</p>
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%%">
                  <tr><td style="%5$s">1</td><td style="%4$s"><b>Sign in</b> with your username or email</td></tr>
                  <tr><td style="%5$s">2</td><td style="%4$s"><b>Build your portfolio</b>: add your profile, experience and projects</td></tr>
                  <tr><td style="%5$s">3</td><td style="%4$s"><b>Save and share</b>: keep it in your account and download a polished PDF</td></tr>
                </table>
                <div style="margin:22px 0 4px">
                  <a href="%2$s" style="display:inline-block;background:#3d63f0;color:#ffffff;text-decoration:none;font-weight:600;font-size:16px;padding:13px 28px;border-radius:999px">Start building &rarr;</a>
                </div>
              </td></tr>

              <tr><td style="padding:22px 32px 6px">
                <div style="border-top:1px solid #e3e6ef;padding-top:24px">
                <p style="%3$s">What you can do</p>
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%%">
                  <tr><td style="%6$s">&#10003;</td><td style="%4$s">Build with a guided, step-by-step portfolio builder</td></tr>
                  <tr><td style="%6$s">&#10003;</td><td style="%4$s">Save securely to your account and pick up where you left off</td></tr>
                  <tr><td style="%6$s">&#10003;</td><td style="%4$s">Export a recruiter-ready PDF in one click</td></tr>
                  <tr><td style="%6$s">&#10003;</td><td style="%4$s">Use it on desktop or phone, in light or dark mode</td></tr>
                </table>
                </div>
              </td></tr>

              <tr><td style="padding:22px 32px 6px">
                <div style="background:#f1f4ff;border-radius:14px;padding:20px 22px">
                <p style="%3$s;margin-bottom:10px">Tips for a standout portfolio</p>
                <ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7;color:#2a3048">
                  <li>Lead with a short headline: what you do and what you're looking for</li>
                  <li>Describe projects by impact: the problem, what you built, the result</li>
                  <li>Keep experience recent and relevant, newest first</li>
                  <li>Link your GitHub, LinkedIn and live projects</li>
                </ul>
                </div>
              </td></tr>

              <tr><td style="padding:22px 32px 6px">
                <p style="%3$s">Your account</p>
                <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:1.6">
                  <tr><td style="padding:2px 14px 2px 0;color:#7a8099">Username</td><td style="font-weight:600">%1$s</td></tr>
                  <tr><td style="padding:2px 14px 2px 0;color:#7a8099">Sign in at</td><td><a href="%2$s" style="color:#3d63f0">%2$s</a></td></tr>
                </table>
              </td></tr>

              <tr><td style="padding:24px 32px 30px">
                <p style="margin:0 0 6px;font-size:15px;line-height:1.6;color:#4a5068">Questions or feedback? Just reply to this email or write to <a href="mailto:%7$s" style="color:#3d63f0">%7$s</a>. I read every message.</p>
                <p style="margin:18px 0 0;font-size:15px;line-height:1.5;color:#141826">Happy building,<br><b>Sunil Kumar</b><br><span style="color:#7a8099">Creator, Foliocraft</span></p>
              </td></tr>

              <tr><td style="padding:18px 32px;background:#f8f9fc;border-top:1px solid #e3e6ef;font-size:12px;line-height:1.7;color:#7a8099">
                <a href="%2$s" style="color:#7a8099">Website</a> &nbsp;&middot;&nbsp; <a href="%8$s" style="color:#7a8099">LinkedIn</a><br>
                You're receiving this because you created a Foliocraft account. If that wasn't you, you can ignore this email.<br>
                Foliocraft &middot; Portfolios, carefully made
              </td></tr>
            </table>
            </td></tr></table>
            </body></html>
            """.formatted(name, url, h2, li, num, tick, CONTACT, LINKEDIN);
    }
}
