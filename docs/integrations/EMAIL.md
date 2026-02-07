# Email Integration Guide

This guide provides comprehensive instructions for integrating OpenClaw Enterprise with various email providers, enabling your application to send notifications, monitor inboxes, and automate email-based workflows.

## Prerequisites

- OpenClaw Enterprise installation
- Email account with IMAP/SMTP access
- Administrative access to email provider settings
- Understanding of email protocols (IMAP, SMTP, OAuth)

## Table of Contents

1. [Gmail Setup](#gmail-setup)
2. [Outlook/Office 365 Setup](#outlookoffice-365-setup)
3. [Custom Domain Email Setup](#custom-domain-email-setup)
4. [IMAP/SMTP Configuration](#imapsmtp-configuration)
5. [Configuring OpenClaw](#configuring-openclaw)
6. [Security Best Practices](#security-best-practices)
7. [Testing the Integration](#testing-the-integration)
8. [Troubleshooting](#troubleshooting)

## Gmail Setup

Gmail requires additional security configuration to allow third-party application access.

### Method 1: App Passwords (Recommended for Most Users)

#### Step 1: Enable 2-Factor Authentication

1. Go to [https://myaccount.google.com/security](https://myaccount.google.com/security)
2. Under **"How you sign in to Google"**, click **2-Step Verification**
3. Click **"Get Started"** and follow the setup process
4. Choose your preferred 2FA method:
   - Google Authenticator app (recommended)
   - SMS text message
   - Voice call
   - Security key

> **Important**: App Passwords only work when 2FA is enabled.

#### Step 2: Generate App Password

1. Return to [https://myaccount.google.com/security](https://myaccount.google.com/security)
2. Under **"How you sign in to Google"**, click **App passwords**
3. You may need to re-enter your password
4. Select app: **Mail**
5. Select device: **Other (Custom name)**
6. Enter name: `OpenClaw Enterprise`
7. Click **"Generate"**
8. Copy the 16-character password (format: `xxxx xxxx xxxx xxxx`)

> **Screenshot Note**: The password is shown only once. Save it immediately.

#### Step 3: Enable IMAP Access

1. Go to Gmail settings: [https://mail.google.com/mail/u/0/#settings/fwdandpop](https://mail.google.com/mail/u/0/#settings/fwdandpop)
2. Click **"Forwarding and POP/IMAP"** tab
3. Under **IMAP access**, select **"Enable IMAP"**
4. Click **"Save Changes"**

#### Gmail IMAP/SMTP Settings

```yaml
IMAP:
  Host: imap.gmail.com
  Port: 993
  Security: SSL/TLS
  Username: your-email@gmail.com
  Password: [16-character app password]

SMTP:
  Host: smtp.gmail.com
  Port: 465 (SSL) or 587 (TLS)
  Security: SSL/TLS
  Username: your-email@gmail.com
  Password: [16-character app password]
```

### Method 2: OAuth 2.0 (Recommended for Production)

For production environments, OAuth 2.0 is more secure and doesn't require app passwords.

#### Step 1: Create Google Cloud Project

1. Go to [https://console.cloud.google.com](https://console.cloud.google.com)
2. Click **"Select a project"** > **"New Project"**
3. Project name: `OpenClaw Email Integration`
4. Click **"Create"**

#### Step 2: Enable Gmail API

1. In the project dashboard, click **"Enable APIs and Services"**
2. Search for **"Gmail API"**
3. Click **Gmail API** > **"Enable"**

#### Step 3: Configure OAuth Consent Screen

1. Go to **APIs & Services** > **OAuth consent screen**
2. Select **User type**:
   - **Internal**: For workspace accounts only
   - **External**: For any Google account
3. Fill in application information:
   - **App name**: OpenClaw Enterprise
   - **User support email**: your-email@gmail.com
   - **Developer contact**: your-email@gmail.com
4. Click **"Save and Continue"**
5. Add scopes:
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/gmail.readonly`
6. Click **"Save and Continue"**

#### Step 4: Create OAuth Credentials

1. Go to **APIs & Services** > **Credentials**
2. Click **"Create Credentials"** > **"OAuth client ID"**
3. Application type: **Web application**
4. Name: `OpenClaw Email Client`
5. Authorized redirect URIs:
   ```
   http://localhost:8000/api/email/oauth/callback
   https://your-domain.com/api/email/oauth/callback
   ```
6. Click **"Create"**
7. Save the **Client ID** and **Client Secret**

#### Step 5: Obtain Refresh Token

Use OpenClaw's OAuth helper or run this flow:

```bash
# Using OpenClaw CLI
openclaw email oauth-setup gmail \
  --client-id "your-client-id" \
  --client-secret "your-client-secret"

# This will open a browser window for authentication
# After authorizing, you'll receive a refresh token
```

## Outlook/Office 365 Setup

Microsoft offers multiple authentication methods for email access.

### Method 1: App Passwords (Personal Accounts Only)

> **Note**: App passwords work for personal Microsoft accounts (outlook.com, hotmail.com, live.com) but not for Office 365 work/school accounts.

#### Step 1: Enable 2-Step Verification

1. Go to [https://account.microsoft.com/security](https://account.microsoft.com/security)
2. Click **Advanced security options**
3. Under **Two-step verification**, click **Turn on**
4. Follow the setup wizard

#### Step 2: Create App Password

1. Return to [https://account.microsoft.com/security](https://account.microsoft.com/security)
2. Click **Advanced security options**
3. Under **App passwords**, click **Create a new app password**
4. Copy the generated password

#### Outlook.com IMAP/SMTP Settings

```yaml
IMAP:
  Host: outlook.office365.com
  Port: 993
  Security: SSL/TLS
  Username: your-email@outlook.com
  Password: [app password]

SMTP:
  Host: smtp.office365.com
  Port: 587
  Security: STARTTLS
  Username: your-email@outlook.com
  Password: [app password]
```

### Method 2: OAuth 2.0 (Office 365 & Outlook.com)

This method works for both personal and organizational accounts.

#### Step 1: Register Application in Azure

1. Go to [https://portal.azure.com](https://portal.azure.com)
2. Navigate to **Azure Active Directory** > **App registrations**
3. Click **"+ New registration"**
4. Configure:
   - **Name**: OpenClaw Email Integration
   - **Supported account types**: Choose based on your needs
   - **Redirect URI**: Web - `https://your-domain.com/api/email/oauth/callback`
5. Click **"Register"**

#### Step 2: Configure API Permissions

1. Click **API permissions** > **"+ Add a permission"**
2. Select **Microsoft Graph**
3. Choose **Delegated permissions**
4. Add these permissions:
   ```
   Mail.Read
   Mail.ReadWrite
   Mail.Send
   IMAP.AccessAsUser.All
   SMTP.Send
   offline_access
   ```
5. Click **"Add permissions"**
6. Click **"Grant admin consent"** (if organizational account)

#### Step 3: Create Client Secret

1. Click **Certificates & secrets**
2. Click **"+ New client secret"**
3. Description: `OpenClaw Email Secret`
4. Expiry: Choose appropriate duration
5. Click **"Add"**
6. **Copy the secret value immediately**

#### Step 4: Obtain Tokens

```bash
# Using OpenClaw CLI
openclaw email oauth-setup microsoft \
  --client-id "your-client-id" \
  --client-secret "your-client-secret" \
  --tenant-id "common"  # or your specific tenant ID
```

### Method 3: Modern Authentication (IMAP/SMTP with OAuth)

Office 365 supports IMAP/SMTP with OAuth tokens instead of passwords.

#### Configuration Example

```yaml
IMAP:
  Host: outlook.office365.com
  Port: 993
  Security: SSL/TLS
  Auth: XOAUTH2
  Username: your-email@company.com
  Access Token: [OAuth access token]

SMTP:
  Host: smtp.office365.com
  Port: 587
  Security: STARTTLS
  Auth: XOAUTH2
  Username: your-email@company.com
  Access Token: [OAuth access token]
```

## Custom Domain Email Setup

For custom domain emails, configuration depends on your email hosting provider.

### Popular Email Hosting Providers

#### 1. Google Workspace (G Suite)

Same as Gmail setup, but with your custom domain email.

```yaml
IMAP Host: imap.gmail.com
SMTP Host: smtp.gmail.com
Username: you@yourdomain.com
```

#### 2. Microsoft 365

Same as Outlook setup, but with your custom domain.

```yaml
IMAP Host: outlook.office365.com
SMTP Host: smtp.office365.com
Username: you@yourdomain.com
```

#### 3. Zoho Mail

```yaml
IMAP:
  Host: imap.zoho.com
  Port: 993
  Security: SSL/TLS

SMTP:
  Host: smtp.zoho.com
  Port: 465 (SSL) or 587 (TLS)
  Security: SSL/TLS
```

#### 4. ProtonMail Bridge

ProtonMail requires the Bridge app for IMAP/SMTP access:

1. Download and install [ProtonMail Bridge](https://protonmail.com/bridge/)
2. Sign in with your ProtonMail account
3. The Bridge provides local IMAP/SMTP servers

```yaml
IMAP:
  Host: 127.0.0.1
  Port: 1143
  Security: STARTTLS
  Username: [from Bridge]
  Password: [from Bridge]

SMTP:
  Host: 127.0.0.1
  Port: 1025
  Security: STARTTLS
```

#### 5. FastMail

```yaml
IMAP:
  Host: imap.fastmail.com
  Port: 993
  Security: SSL/TLS

SMTP:
  Host: smtp.fastmail.com
  Port: 465 (SSL) or 587 (TLS)
  Security: SSL/TLS
```

#### 6. iCloud Mail

Requires app-specific password:

1. Go to [https://appleid.apple.com](https://appleid.apple.com)
2. Sign in > Security > App-Specific Passwords
3. Generate password for "OpenClaw"

```yaml
IMAP:
  Host: imap.mail.me.com
  Port: 993
  Security: SSL/TLS
  Username: your-email@icloud.com

SMTP:
  Host: smtp.mail.me.com
  Port: 587
  Security: STARTTLS
```

### Self-Hosted Email Servers

#### Postfix/Dovecot

```yaml
IMAP:
  Host: mail.yourdomain.com
  Port: 993 or 143
  Security: SSL/TLS or STARTTLS

SMTP:
  Host: mail.yourdomain.com
  Port: 465, 587, or 25
  Security: SSL/TLS or STARTTLS
```

#### Exchange Server

```yaml
IMAP:
  Host: mail.yourdomain.com
  Port: 993
  Security: SSL/TLS

SMTP:
  Host: mail.yourdomain.com
  Port: 587
  Security: STARTTLS
```

## IMAP/SMTP Configuration

### Understanding Ports and Security

#### IMAP Ports

- **Port 143**: IMAP with STARTTLS (upgrade to TLS)
- **Port 993**: IMAP with SSL/TLS (encrypted from start)

#### SMTP Ports

- **Port 25**: Unencrypted (not recommended for client use)
- **Port 465**: SMTP with SSL/TLS (implicit)
- **Port 587**: SMTP with STARTTLS (explicit, recommended)

### Security Protocols

#### SSL/TLS (Implicit)
Connection is encrypted from the start.

```yaml
security: ssl
# or
security: tls
```

#### STARTTLS (Explicit)
Connection starts unencrypted, then upgrades to TLS.

```yaml
security: starttls
```

### Connection Testing

Test IMAP connection:

```bash
# Using OpenSSL
openssl s_client -connect imap.gmail.com:993 -crlf

# Expected output should include certificate and connection info
# Type: a1 LOGIN username password
# Should respond: a1 OK Logged in
```

Test SMTP connection:

```bash
# Using OpenSSL
openssl s_client -connect smtp.gmail.com:587 -starttls smtp

# Type: EHLO localhost
# Type: AUTH LOGIN
# Provide base64 encoded username and password
```

## Configuring OpenClaw

### Step 1: Set Environment Variables

Create or update your `.env` file:

```bash
# Email Integration - Gmail Example
EMAIL_ENABLED=true
EMAIL_PROVIDER=gmail

# IMAP Configuration
EMAIL_IMAP_HOST=imap.gmail.com
EMAIL_IMAP_PORT=993
EMAIL_IMAP_SECURITY=ssl
EMAIL_IMAP_USERNAME=your-email@gmail.com
EMAIL_IMAP_PASSWORD=your-app-password

# SMTP Configuration
EMAIL_SMTP_HOST=smtp.gmail.com
EMAIL_SMTP_PORT=587
EMAIL_SMTP_SECURITY=starttls
EMAIL_SMTP_USERNAME=your-email@gmail.com
EMAIL_SMTP_PASSWORD=your-app-password

# OAuth (if using OAuth instead of passwords)
EMAIL_OAUTH_ENABLED=false
EMAIL_OAUTH_CLIENT_ID=your-client-id
EMAIL_OAUTH_CLIENT_SECRET=your-client-secret
EMAIL_OAUTH_REFRESH_TOKEN=your-refresh-token

# Email Behavior
EMAIL_FROM_ADDRESS=your-email@gmail.com
EMAIL_FROM_NAME=OpenClaw Notifications
EMAIL_REPLY_TO=noreply@yourdomain.com

# Monitoring
EMAIL_CHECK_INTERVAL=300  # seconds
EMAIL_MONITOR_FOLDERS=INBOX,Sent
```

### Step 2: Update Configuration File

Edit `config/integrations.yaml`:

```yaml
email:
  enabled: true
  provider: gmail  # gmail, outlook, custom

  # IMAP settings for receiving emails
  imap:
    host: ${EMAIL_IMAP_HOST}
    port: ${EMAIL_IMAP_PORT}
    security: ${EMAIL_IMAP_SECURITY}  # ssl, tls, starttls
    username: ${EMAIL_IMAP_USERNAME}
    password: ${EMAIL_IMAP_PASSWORD}

    # Connection settings
    timeout: 30
    use_uid: true

    # Folder monitoring
    folders:
      - INBOX
      - Sent

    # Polling
    check_interval: 300  # seconds
    batch_size: 50

  # SMTP settings for sending emails
  smtp:
    host: ${EMAIL_SMTP_HOST}
    port: ${EMAIL_SMTP_PORT}
    security: ${EMAIL_SMTP_SECURITY}
    username: ${EMAIL_SMTP_USERNAME}
    password: ${EMAIL_SMTP_PASSWORD}

    # Connection settings
    timeout: 30
    local_hostname: localhost

    # From settings
    from_address: ${EMAIL_FROM_ADDRESS}
    from_name: ${EMAIL_FROM_NAME}
    reply_to: ${EMAIL_REPLY_TO}

  # OAuth configuration (optional)
  oauth:
    enabled: ${EMAIL_OAUTH_ENABLED}
    provider: google  # google, microsoft
    client_id: ${EMAIL_OAUTH_CLIENT_ID}
    client_secret: ${EMAIL_OAUTH_CLIENT_SECRET}
    refresh_token: ${EMAIL_OAUTH_REFRESH_TOKEN}
    token_url: https://oauth2.googleapis.com/token
    scopes:
      - https://www.googleapis.com/auth/gmail.send
      - https://www.googleapis.com/auth/gmail.readonly

  # Email processing
  processing:
    # Parse settings
    parse_html: true
    parse_attachments: true
    max_attachment_size: 10485760  # 10MB in bytes

    # Filters
    filters:
      spam_check: true
      virus_scan: false
      whitelist_domains:
        - yourdomain.com
        - trusted-domain.com
      blacklist_domains:
        - spam-domain.com

  # Notifications
  notifications:
    error_alerts: true
    send_confirmations: false
    daily_summary: true

  # Rate limiting
  rate_limit:
    emails_per_hour: 100
    retry_attempts: 3
    backoff_multiplier: 2

  # Templates
  templates:
    directory: /app/templates/email
    default_template: default.html
    use_html: true
    use_plaintext_fallback: true
```

### Step 3: Create Email Templates

Create `templates/email/default.html`:

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ subject }}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            background-color: #00A4EF;
            color: white;
            padding: 20px;
            text-align: center;
        }
        .content {
            padding: 20px;
            background-color: #f9f9f9;
        }
        .footer {
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #666;
        }
        .button {
            display: inline-block;
            padding: 10px 20px;
            background-color: #00A4EF;
            color: white;
            text-decoration: none;
            border-radius: 5px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ title }}</h1>
    </div>
    <div class="content">
        {{ content }}
    </div>
    <div class="footer">
        <p>This email was sent by OpenClaw Enterprise</p>
        <p>{{ from_name }} | {{ from_address }}</p>
    </div>
</body>
</html>
```

### Step 4: Restart Services

```bash
# Restart OpenClaw services
openclaw gateway restart

# Or if running directly
systemctl restart openclaw-api
systemctl restart openclaw-worker
```

## Security Best Practices

### 1. Use App-Specific Passwords

Never use your main account password:

- **Gmail**: Use App Passwords
- **Outlook**: Use App Passwords or OAuth
- **Office 365**: Use OAuth only

### 2. Enable 2-Factor Authentication

Always enable 2FA on email accounts:

- Protects against password compromise
- Required for app passwords
- Adds additional security layer

### 3. Secure Credential Storage

```bash
# Use environment variables, not hardcoded values
# Bad:
EMAIL_PASSWORD=mypassword123

# Good:
EMAIL_PASSWORD=${SECURE_EMAIL_PASSWORD}

# Better: Use secrets management
EMAIL_PASSWORD=$(vault read -field=password secret/email)

# Best: Use OAuth tokens with automatic refresh
EMAIL_OAUTH_ENABLED=true
```

### 4. Encrypt Credentials at Rest

```yaml
# Encrypt sensitive config files
ansible-vault encrypt config/integrations.yaml

# Or use encrypted environment files
gpg -c .env.production
```

### 5. Use TLS/SSL for All Connections

```yaml
# Always use encrypted connections
imap:
  security: ssl  # or starttls
smtp:
  security: starttls  # or ssl

# Never use:
security: none  # DON'T DO THIS
```

### 6. Implement Rate Limiting

Prevent abuse and respect provider limits:

```yaml
rate_limit:
  emails_per_hour: 100
  emails_per_day: 500
  retry_attempts: 3
```

### 7. Validate Email Addresses

```python
import re

def validate_email(email):
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None
```

### 8. Sanitize Email Content

Prevent injection attacks:

```python
from email.utils import parseaddr
from html import escape

def sanitize_email_content(content, content_type='html'):
    if content_type == 'html':
        return escape(content)
    return content
```

### 9. Monitor for Suspicious Activity

```yaml
monitoring:
  alert_on_failed_auth: true
  alert_on_rate_limit: true
  log_all_sends: true
  audit_recipients: true
```

### 10. Regular Security Audits

- Rotate credentials every 90 days
- Review access logs monthly
- Update dependencies regularly
- Test disaster recovery procedures

## Testing the Integration

### Test 1: Connection Test

Verify IMAP and SMTP connections:

```bash
# Using OpenClaw CLI
openclaw email test-connection

# Expected output:
# ✓ IMAP connection successful
# ✓ SMTP connection successful
# ✓ Authentication successful
```

### Test 2: Send Test Email

```bash
# Send a basic email
openclaw email send \
  --to "recipient@example.com" \
  --subject "Test from OpenClaw" \
  --body "This is a test message"

# Send HTML email with template
openclaw email send \
  --to "recipient@example.com" \
  --subject "Test with Template" \
  --template "default" \
  --data '{"title": "Test", "content": "Hello World"}'
```

### Test 3: Receive and Parse Email

```bash
# Fetch latest emails
openclaw email fetch --limit 10

# Monitor inbox
openclaw email monitor --folder INBOX
```

### Test 4: OAuth Token Validation

If using OAuth:

```bash
# Test OAuth token
openclaw email oauth-test

# Refresh token
openclaw email oauth-refresh
```

### Test 5: End-to-End Test

```bash
# Run comprehensive test
openclaw email test-all

# This will:
# 1. Test IMAP connection
# 2. Test SMTP connection
# 3. Send test email to yourself
# 4. Fetch the email back
# 5. Verify delivery
```

## Troubleshooting

### Issue 1: "Authentication Failed" Error

**Symptoms**: Cannot connect to IMAP/SMTP server

**Solutions**:

#### Gmail
- Verify 2FA is enabled
- Check app password is correct (16 characters, no spaces)
- Ensure IMAP is enabled in Gmail settings
- Try regenerating app password

```bash
# Test authentication
curl -u "username:password" --url "imaps://imap.gmail.com:993/INBOX"
```

#### Outlook/Office 365
- Verify app password or OAuth token
- Check if account requires modern authentication
- Ensure permissions are granted
- Try basic authentication if supported

### Issue 2: "Connection Timed Out"

**Symptoms**: Cannot connect to mail server

**Solutions**:
- Check firewall rules allow outbound connections
- Verify ports 993 (IMAP) and 587 (SMTP) are open
- Test with telnet or openssl:

```bash
# Test IMAP
telnet imap.gmail.com 993

# Test SMTP
telnet smtp.gmail.com 587

# Test with SSL
openssl s_client -connect imap.gmail.com:993
```

- Check if your IP is blocked by provider
- Verify DNS resolution works:

```bash
nslookup imap.gmail.com
```

### Issue 3: "Certificate Verification Failed"

**Symptoms**: SSL/TLS certificate errors

**Solutions**:
- Update CA certificates:

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install ca-certificates

# Alpine (lightweight environments)
apk update && apk add ca-certificates
```

- Verify system time is correct:

```bash
date
# If wrong, sync with NTP
ntpdate pool.ntp.org
```

- For self-signed certificates (not recommended for production):

```yaml
imap:
  verify_ssl: false  # Only for testing!
```

### Issue 4: "Message Too Large" Error

**Symptoms**: Cannot send emails with attachments

**Solutions**:
- Check attachment size limits:
  - Gmail: 25MB
  - Outlook: 20MB
  - Custom: Varies

```yaml
smtp:
  max_message_size: 10485760  # 10MB
```

- Compress attachments before sending
- Use file sharing links instead of attachments

### Issue 5: Emails Going to Spam

**Symptoms**: Sent emails land in spam folders

**Solutions**:
- Set up SPF record:

```dns
yourdomain.com. IN TXT "v=spf1 include:_spf.google.com ~all"
```

- Set up DKIM signing
- Set up DMARC policy:

```dns
_dmarc.yourdomain.com. IN TXT "v=DMARC1; p=none; rua=mailto:admin@yourdomain.com"
```

- Use authenticated sender
- Avoid spam trigger words
- Include unsubscribe link

### Issue 6: Rate Limiting

**Symptoms**: "Too many requests" or similar errors

**Solutions**:

#### Gmail Limits
- 500 emails/day (free)
- 2000 emails/day (workspace)
- Implement rate limiting:

```yaml
rate_limit:
  emails_per_hour: 20
  emails_per_day: 400
```

#### Outlook Limits
- 300 emails/day (free)
- 10,000 emails/day (Office 365)

### Issue 7: OAuth Token Expired

**Symptoms**: Authentication works initially, then fails

**Solutions**:
- Implement automatic token refresh:

```python
def refresh_oauth_token():
    response = requests.post(
        'https://oauth2.googleapis.com/token',
        data={
            'client_id': CLIENT_ID,
            'client_secret': CLIENT_SECRET,
            'refresh_token': REFRESH_TOKEN,
            'grant_type': 'refresh_token'
        }
    )
    return response.json()['access_token']
```

- Check token expiry before each request
- Store refresh token securely

### Issue 8: "Folder Not Found" Error

**Symptoms**: Cannot access specific email folders

**Solutions**:
- List available folders:

```bash
openclaw email list-folders

# Or using OpenSSL
openssl s_client -connect imap.gmail.com:993
# Then: a1 LOGIN username password
# Then: a2 LIST "" "*"
```

- Use correct folder names (case-sensitive):
  - Gmail: `[Gmail]/Sent Mail`, `[Gmail]/Drafts`
  - Outlook: `Sent Items`, `Deleted Items`
  - Custom: Varies

### Issue 9: Special Characters in Emails

**Symptoms**: Emails display incorrectly

**Solutions**:
- Use UTF-8 encoding:

```yaml
smtp:
  encoding: utf-8
```

- Set proper headers:

```python
msg['Content-Type'] = 'text/html; charset=utf-8'
msg['Content-Transfer-Encoding'] = 'base64'
```

### Issue 10: Emails Not Being Fetched

**Symptoms**: IMAP connection works but no emails retrieved

**Solutions**:
- Check folder permissions
- Verify search criteria:

```bash
# Fetch all unseen emails
openclaw email fetch --filter "UNSEEN"

# Fetch from specific date
openclaw email fetch --filter "SINCE 01-Jan-2026"
```

- Increase batch size:

```yaml
imap:
  batch_size: 100  # Fetch more at once
```

## Performance Optimization

### 1. Connection Pooling

```yaml
imap:
  pool:
    enabled: true
    size: 5
    timeout: 300
```

### 2. Caching

```yaml
caching:
  enabled: true
  folder_list_ttl: 3600
  message_cache_size: 1000
```

### 3. Parallel Processing

```yaml
processing:
  parallel: true
  workers: 4
  queue_size: 100
```

### 4. Selective Sync

```yaml
sync:
  # Only sync recent emails
  date_range: 30  # days

  # Only sync specific folders
  folders:
    - INBOX

  # Skip large attachments
  skip_attachments_over: 5242880  # 5MB
```

## Additional Resources

- [Gmail API Documentation](https://developers.google.com/gmail/api)
- [Microsoft Graph Mail API](https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview)
- [IMAP Protocol RFC 3501](https://tools.ietf.org/html/rfc3501)
- [SMTP Protocol RFC 5321](https://tools.ietf.org/html/rfc5321)
- [Email Security Best Practices](https://www.cert.org/emailsecurity/)
- [OpenClaw Email Integration Source](../../packages/integrations/email/)

## Support

For issues not covered in this guide:

1. Check logs: `journalctl -u openclaw | grep email`
2. Enable debug mode:
   ```yaml
   email:
     debug: true
     log_level: DEBUG
   ```
3. Search GitHub issues or create new one with:
   - Error messages (redact credentials)
   - Provider and configuration
   - Steps to reproduce

---

**Last Updated**: February 2026
**Version**: 1.0.0
