# Slack Integration Guide

This guide walks you through setting up Slack integration for OpenClaw Enterprise, allowing your application to send notifications, receive commands, and interact with your Slack workspace.

## Prerequisites

- A Slack workspace where you have admin permissions
- OpenClaw Enterprise installation
- Basic understanding of OAuth and API tokens

## Table of Contents

1. [Creating a Slack App](#creating-a-slack-app)
2. [Configuring Bot Token Scopes](#configuring-bot-token-scopes)
3. [Installing to Workspace](#installing-to-workspace)
4. [Obtaining Credentials](#obtaining-credentials)
5. [Configuring OpenClaw](#configuring-openclaw)
6. [Testing the Integration](#testing-the-integration)
7. [Common Issues and Troubleshooting](#common-issues-and-troubleshooting)

## Creating a Slack App

### Step 1: Access Slack API Portal

1. Navigate to [https://api.slack.com/apps](https://api.slack.com/apps)
2. Click **"Create New App"**
3. Choose **"From scratch"**

### Step 2: Configure Basic Information

1. **App Name**: Enter a descriptive name (e.g., "OpenClaw Bot")
2. **Workspace**: Select your development workspace
3. Click **"Create App"**

> **Screenshot Note**: After creation, you'll see the app dashboard with various configuration options.

### Step 3: Configure App Display

1. Go to **Settings** > **Basic Information**
2. Under **Display Information**:
   - Add an **App Icon** (512x512 px recommended)
   - Set a **Short Description**: "OpenClaw Enterprise integration"
   - Add a **Background Color** for your app
3. Click **"Save Changes"**

## Configuring Bot Token Scopes

Bot scopes define what your bot can do in the workspace. Configure appropriate permissions based on your integration needs.

### Step 1: Access OAuth & Permissions

1. In the left sidebar, go to **Features** > **OAuth & Permissions**
2. Scroll to **Scopes** section
3. Under **Bot Token Scopes**, click **"Add an OAuth Scope"**

### Step 2: Add Required Scopes

Add the following scopes based on your requirements:

#### Essential Scopes (Minimum Required)

```
chat:write          - Send messages as the bot
chat:write.public   - Send messages to channels without joining
```

#### Common Additional Scopes

```
channels:read       - View basic channel information
channels:history    - View messages in public channels
groups:read         - View basic private channel information
groups:history      - View messages in private channels
im:read            - View basic DM information
im:history         - View messages in DMs
im:write           - Start direct messages with users
users:read         - View users in workspace
reactions:write    - Add reactions to messages
files:write        - Upload files and messages
app_mentions:read  - View messages that mention your app
commands           - Add slash commands
```

### Step 3: Event Subscriptions (Optional)

If you need to receive real-time events:

1. Go to **Features** > **Event Subscriptions**
2. Toggle **Enable Events** to On
3. Set **Request URL**: `https://your-domain.com/api/slack/events`
4. Under **Subscribe to bot events**, add:
   ```
   message.channels
   message.groups
   message.im
   app_mention
   ```

> **Security Note**: Your endpoint must respond to Slack's verification challenge. Ensure SSL/TLS is properly configured.

## Installing to Workspace

### Step 1: Install the App

1. Go to **Settings** > **Install App**
2. Click **"Install to Workspace"**
3. Review the permissions requested
4. Click **"Allow"**

> **Note**: If you modify scopes later, you'll need to reinstall the app.

### Step 2: Verify Installation

After installation, you should see:
- **Bot User OAuth Token** (starts with `xoxb-`)
- **Installation timestamp**

## Obtaining Credentials

You'll need two key credentials to integrate with OpenClaw.

### Bot Token

1. Go to **OAuth & Permissions**
2. Copy the **Bot User OAuth Token** (starts with `xoxb-`)
3. Store this securely - it's required for API calls

```
Example: xoxb-1234567890-1234567890123-AbCdEfGhIjKlMnOpQrStUvWx
```

### Signing Secret

1. Go to **Settings** > **Basic Information**
2. Scroll to **App Credentials**
3. Copy the **Signing Secret**
4. This is used to verify requests from Slack

```
Example: 1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p
```

> **Security Warning**: Never commit these credentials to version control. Use environment variables or secure credential management.

## Configuring OpenClaw

### Step 1: Set Environment Variables

Create or update your `.env` file:

```bash
# Slack Integration
SLACK_BOT_TOKEN=xoxb-your-bot-token-here
SLACK_SIGNING_SECRET=your-signing-secret-here
SLACK_APP_TOKEN=xapp-your-app-token-here  # Only if using Socket Mode

# Optional: Default channel for notifications
SLACK_DEFAULT_CHANNEL=#general
SLACK_NOTIFICATIONS_ENABLED=true
```

### Step 2: Update Configuration File

Edit `config/integrations.yaml`:

```yaml
slack:
  enabled: true
  bot_token: ${SLACK_BOT_TOKEN}
  signing_secret: ${SLACK_SIGNING_SECRET}
  default_channel: ${SLACK_DEFAULT_CHANNEL}

  # Notification settings
  notifications:
    error_alerts: true
    status_updates: true
    deployment_notifications: true

  # Rate limiting
  rate_limit:
    messages_per_minute: 20
    retry_attempts: 3

  # Message formatting
  formatting:
    use_markdown: true
    thread_replies: true
    mention_users: true
```

### Step 3: Restart Services

```bash
# Restart OpenClaw services
docker-compose restart api worker

# Or if running directly
systemctl restart openclaw-api
systemctl restart openclaw-worker
```

## Testing the Integration

### Test 1: Send a Test Message

Use the OpenClaw CLI or API to send a test message:

```bash
# Using CLI
openclaw slack send --channel "#general" --message "Hello from OpenClaw!"

# Using curl
curl -X POST http://localhost:8000/api/v1/slack/send \
  -H "Content-Type: application/json" \
  -d '{
    "channel": "#general",
    "text": "Hello from OpenClaw!",
    "username": "OpenClaw Bot"
  }'
```

### Test 2: Verify Bot Presence

1. Open your Slack workspace
2. Go to the configured channel
3. Check if the message appears
4. Verify the bot shows as online in the app directory

### Test 3: Test Slash Commands (if configured)

If you've set up slash commands:

1. In any Slack channel, type `/openclaw help`
2. Verify you receive a response
3. Test other commands as needed

### Test 4: Check Event Handling

If event subscriptions are enabled:

1. Mention the bot: `@OpenClaw status`
2. Check OpenClaw logs for the event:
   ```bash
   docker-compose logs -f api | grep slack
   ```

## Common Issues and Troubleshooting

### Issue 1: "not_authed" or "invalid_auth" Error

**Symptoms**: API calls fail with authentication errors

**Solutions**:
- Verify the bot token starts with `xoxb-`
- Check that the token hasn't been revoked
- Ensure the app is installed to the workspace
- Verify environment variables are loaded correctly

```bash
# Test token validity
curl https://slack.com/api/auth.test \
  -H "Authorization: Bearer $SLACK_BOT_TOKEN"
```

### Issue 2: "channel_not_found" Error

**Symptoms**: Bot can't find or post to channels

**Solutions**:
- Ensure channel name includes `#` prefix
- Verify the bot has been invited to private channels
- Check that `channels:read` scope is granted
- Use channel ID instead of name for reliability

```bash
# Get channel ID
curl https://slack.com/api/conversations.list \
  -H "Authorization: Bearer $SLACK_BOT_TOKEN"
```

### Issue 3: "missing_scope" Error

**Symptoms**: Operations fail due to insufficient permissions

**Solutions**:
1. Go to **OAuth & Permissions** in Slack app settings
2. Add the required scope mentioned in the error
3. Reinstall the app to workspace
4. Restart OpenClaw services

### Issue 4: Messages Not Appearing

**Symptoms**: API returns success but messages don't show

**Solutions**:
- Check if bot is in the channel (for private channels)
- Verify channel exists and bot has access
- Check Slack workspace's message retention policies
- Review OpenClaw logs for actual API responses

```bash
# Enable debug logging
export OPENCLAW_LOG_LEVEL=DEBUG
docker-compose restart api
```

### Issue 5: Rate Limiting

**Symptoms**: `rate_limited` errors from Slack API

**Solutions**:
- Implement exponential backoff in retry logic
- Reduce message frequency in configuration
- Use batch operations where possible
- Monitor the `Retry-After` header

```yaml
# Adjust rate limits in config
slack:
  rate_limit:
    messages_per_minute: 10  # Reduced from 20
    retry_attempts: 5
    backoff_multiplier: 2
```

### Issue 6: SSL/TLS Certificate Errors

**Symptoms**: Event subscriptions fail to verify

**Solutions**:
- Ensure your endpoint uses HTTPS (not HTTP)
- Verify SSL certificate is valid and not self-signed
- Check that domain resolves correctly
- Test with `curl -v https://your-domain.com/api/slack/events`

### Issue 7: Events Not Being Received

**Symptoms**: Slack events don't trigger OpenClaw actions

**Solutions**:
- Verify Request URL returns 200 status
- Check that event subscriptions are enabled
- Ensure the correct events are subscribed
- Review ngrok/tunnel configuration if in development
- Check firewall rules and network accessibility

```bash
# Test event endpoint
curl -X POST http://localhost:8000/api/slack/events \
  -H "Content-Type: application/json" \
  -d '{"type": "url_verification", "challenge": "test"}'
```

## Security Best Practices

### 1. Verify Request Signatures

Always verify that requests come from Slack:

```python
import hmac
import hashlib

def verify_slack_signature(request_body, timestamp, signature, signing_secret):
    sig_basestring = f'v0:{timestamp}:{request_body}'
    my_signature = 'v0=' + hmac.new(
        signing_secret.encode(),
        sig_basestring.encode(),
        hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(my_signature, signature)
```

### 2. Token Storage

- Never hardcode tokens in source code
- Use environment variables or secret managers
- Rotate tokens periodically
- Restrict access to token storage

### 3. Scope Minimization

- Only request scopes you actually need
- Review and remove unused scopes regularly
- Document why each scope is required

### 4. Network Security

- Use HTTPS for all endpoints
- Implement rate limiting
- Log all API interactions
- Monitor for unusual activity

## Advanced Configuration

### Socket Mode (Alternative to Events)

For development or environments without public URLs:

1. Enable Socket Mode in **Settings** > **Socket Mode**
2. Create an app-level token with `connections:write` scope
3. Configure OpenClaw to use Socket Mode:

```yaml
slack:
  mode: socket
  app_token: ${SLACK_APP_TOKEN}
```

### Custom Slash Commands

1. Go to **Features** > **Slash Commands**
2. Click **"Create New Command"**
3. Configure:
   - **Command**: `/openclaw`
   - **Request URL**: `https://your-domain.com/api/slack/commands`
   - **Short Description**: "Interact with OpenClaw"
   - **Usage Hint**: `[action] [parameters]`

### Interactive Components

For buttons, menus, and other interactive elements:

1. Go to **Features** > **Interactivity & Shortcuts**
2. Toggle **Interactivity** to On
3. Set **Request URL**: `https://your-domain.com/api/slack/interactive`

## Additional Resources

- [Slack API Documentation](https://api.slack.com/)
- [Bolt for Python](https://slack.dev/bolt-python/concepts) - Official Slack SDK
- [Slack App Management](https://api.slack.com/apps)
- [Rate Limits](https://api.slack.com/docs/rate-limits)
- [OpenClaw Slack Integration Source Code](../../packages/integrations/slack/)

## Support

If you encounter issues not covered in this guide:

1. Check OpenClaw logs: `docker-compose logs -f api`
2. Review Slack API logs in your app settings
3. Search existing GitHub issues
4. Create a new issue with:
   - Error messages and logs
   - Configuration (with secrets redacted)
   - Steps to reproduce

---

**Last Updated**: February 2026
**Version**: 1.0.0
