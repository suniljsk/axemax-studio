-- The welcome flag used to be set before the email was sent, so it was true even when sending failed.
-- Mail never left the live server before a Brevo key was configured, so reset everyone to "not sent";
-- from now on the flag is set only after a successful send, and the admin page can resend.
ALTER TABLE user_accounts ADD COLUMN welcome_email_sent_at TIMESTAMPTZ;
UPDATE user_accounts SET welcome_email_sent = FALSE;
