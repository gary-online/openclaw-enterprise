# Microsoft Teams Integration Guide

This guide provides step-by-step instructions for integrating OpenClaw Enterprise with Microsoft Teams, enabling your application to send notifications, interact with channels, and respond to user commands within Teams.

## Prerequisites

- Microsoft 365 account with admin permissions
- Azure subscription (free tier works)
- OpenClaw Enterprise installation
- Basic understanding of Azure AD and OAuth 2.0

## Table of Contents

1. [Azure App Registration](#azure-app-registration)
2. [API Permissions Configuration](#api-permissions-configuration)
3. [Client Credentials Generation](#client-credentials-generation)
4. [Bot Framework Configuration](#bot-framework-configuration)
5. [Teams App Manifest](#teams-app-manifest)
6. [Configuring OpenClaw](#configuring-openclaw)
7. [Testing the Integration](#testing-the-integration)
8. [Common Issues and Troubleshooting](#common-issues-and-troubleshooting)

## Azure App Registration

### Step 1: Access Azure Portal

1. Navigate to [https://portal.azure.com](https://portal.azure.com)
2. Sign in with your Microsoft 365 admin account
3. Search for **"Azure Active Directory"** or **"Microsoft Entra ID"**

### Step 2: Register New Application

1. In the left sidebar, click **App registrations**
2. Click **"+ New registration"**
3. Fill in the registration form:
   - **Name**: `OpenClaw Teams Integration`
   - **Supported account types**:
     - Select "Accounts in this organizational directory only" for single tenant
     - Select "Accounts in any organizational directory" for multi-tenant
   - **Redirect URI**: Select "Web" and enter:
     ```
     https://your-domain.com/api/teams/auth/callback
     ```
4. Click **"Register"**

> **Screenshot Note**: After registration, you'll see the application overview page with Application (client) ID and Directory (tenant) ID.

### Step 3: Note Essential IDs

From the **Overview** page, copy and save:
- **Application (client) ID**: `12345678-1234-1234-1234-123456789abc`
- **Directory (tenant) ID**: `87654321-4321-4321-4321-cba987654321`

## API Permissions Configuration

Microsoft Teams integration requires specific API permissions to function properly.

### Step 1: Access API Permissions

1. In your app registration, click **API permissions** in the left sidebar
2. Click **"+ Add a permission"**

### Step 2: Add Microsoft Graph Permissions

Select **Microsoft Graph**, then choose **Application permissions** (for daemon apps) or **Delegated permissions** (for user context).

#### Required Application Permissions

```
ChannelMessage.Read.All     - Read all channel messages
ChannelMessage.Send         - Send channel messages
Chat.Read.All              - Read all chat messages
Chat.ReadWrite.All         - Read and write all chats
Team.ReadBasic.All         - Read basic team information
TeamsAppInstallation.ReadWriteForTeam.All - Manage Teams app installations
User.Read.All              - Read all users' basic profiles
```

#### Optional Application Permissions

```
Calendars.Read             - Read calendars
Files.Read.All             - Read all files
Group.Read.All             - Read all groups
ChannelSettings.Read.All   - Read channel settings
TeamSettings.Read.All      - Read team settings
```

#### Common Delegated Permissions (if using user auth)

```
ChannelMessage.Send        - Send messages to channels
Chat.ReadWrite            - Read and write user's chats
Team.ReadBasic.All        - Read basic team info
User.Read                 - Sign in and read user profile
```

### Step 3: Grant Admin Consent

1. After adding all required permissions, click **"Grant admin consent for [Your Organization]"**
2. Confirm the consent dialog
3. Verify all permissions show "Granted for [Your Organization]" with a green checkmark

> **Important**: Admin consent is required for application permissions. Without it, the integration will fail.

## Client Credentials Generation

### Step 1: Create Client Secret

1. In your app registration, click **Certificates & secrets**
2. Under **Client secrets**, click **"+ New client secret"**
3. Configure the secret:
   - **Description**: `OpenClaw Production Secret`
   - **Expires**: Choose appropriate duration (recommend: 12 months max)
4. Click **"Add"**

### Step 2: Save Client Secret

**CRITICAL**: Copy the secret **Value** immediately. It will never be shown again.

```
Example: abc123~DEF456.GHI789-JKL012_MNO345
```

> **Security Warning**: Store this secret securely. Never commit to version control. If lost, you must create a new secret.

### Step 3: Certificate-Based Authentication (Optional, More Secure)

For production environments, consider certificate-based authentication:

1. Generate a self-signed certificate:
   ```bash
   openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
   ```

2. Upload to Azure:
   - Click **Certificates & secrets** > **Certificates**
   - Click **"Upload certificate"**
   - Select your `cert.pem` file
   - Add description and click **"Add"**

3. Use the private key (`key.pem`) in your OpenClaw configuration

## Bot Framework Configuration

For interactive bot capabilities, you need to register with Azure Bot Service.

### Step 1: Create Azure Bot

1. In Azure Portal, search for **"Azure Bot"**
2. Click **"+ Create"**
3. Configure the bot:
   - **Bot handle**: `openclaw-bot` (must be globally unique)
   - **Subscription**: Select your subscription
   - **Resource group**: Create new or use existing
   - **Pricing tier**: F0 (Free) for testing
   - **Microsoft App ID**: Select "Use existing app registration"
   - **App ID**: Paste your Application (client) ID from earlier
4. Click **"Review + create"** then **"Create"**

### Step 2: Configure Bot Messaging Endpoint

1. Go to your Azure Bot resource
2. Click **Configuration** in the left sidebar
3. Set **Messaging endpoint**:
   ```
   https://your-domain.com/api/teams/bot/messages
   ```
4. Click **"Apply"**

> **Note**: The endpoint must be publicly accessible and use HTTPS.

### Step 3: Add Microsoft Teams Channel

1. In your Azure Bot, click **Channels**
2. Click on **Microsoft Teams** icon
3. Accept the Terms of Service
4. Configure:
   - **Messaging**: Enable
   - **Calling**: Enable if you need call/meeting features
   - **Deployment**: Commercial cloud (or appropriate for your region)
5. Click **"Apply"**

### Step 4: Test in Teams

1. In the Teams channel configuration, click **"Microsoft Teams"** link
2. This opens Teams and prompts to add the bot
3. Click **"Add"** to start a chat with your bot

## Teams App Manifest

To distribute your bot or app within Teams, create an app manifest.

### Step 1: Create Manifest Directory

```bash
mkdir -p teams-app
cd teams-app
```

### Step 2: Create manifest.json

Create `manifest.json`:

```json
{
  "$schema": "https://developer.microsoft.com/en-us/json-schemas/teams/v1.16/MicrosoftTeams.schema.json",
  "manifestVersion": "1.16",
  "version": "1.0.0",
  "id": "12345678-1234-1234-1234-123456789abc",
  "packageName": "com.openclaw.teams",
  "developer": {
    "name": "Your Organization",
    "websiteUrl": "https://your-domain.com",
    "privacyUrl": "https://your-domain.com/privacy",
    "termsOfUseUrl": "https://your-domain.com/terms"
  },
  "name": {
    "short": "OpenClaw",
    "full": "OpenClaw Enterprise Integration"
  },
  "description": {
    "short": "OpenClaw integration for Microsoft Teams",
    "full": "Connect your Teams workspace with OpenClaw Enterprise for automated workflows and notifications."
  },
  "icons": {
    "outline": "outline.png",
    "color": "color.png"
  },
  "accentColor": "#00A4EF",
  "bots": [
    {
      "botId": "12345678-1234-1234-1234-123456789abc",
      "scopes": [
        "personal",
        "team",
        "groupchat"
      ],
      "supportsFiles": true,
      "isNotificationOnly": false,
      "commandLists": [
        {
          "scopes": [
            "personal",
            "team",
            "groupchat"
          ],
          "commands": [
            {
              "title": "help",
              "description": "Show available commands"
            },
            {
              "title": "status",
              "description": "Check OpenClaw status"
            }
          ]
        }
      ]
    }
  ],
  "permissions": [
    "identity",
    "messageTeamMembers"
  ],
  "validDomains": [
    "your-domain.com"
  ]
}
```

### Step 3: Create App Icons

1. **color.png**: 192x192 px full-color icon
2. **outline.png**: 32x32 px transparent outline icon

### Step 4: Create App Package

```bash
# In teams-app directory
zip -r openclaw-teams.zip manifest.json color.png outline.png
```

### Step 5: Upload to Teams

1. Open Microsoft Teams
2. Click **Apps** in the left sidebar
3. Click **"Manage your apps"** > **"Upload an app"**
4. Select **"Upload a custom app"**
5. Choose your `openclaw-teams.zip` file
6. Click **"Add"** to install in your team

## Configuring OpenClaw

### Step 1: Set Environment Variables

Create or update your `.env` file:

```bash
# Microsoft Teams Integration
TEAMS_CLIENT_ID=12345678-1234-1234-1234-123456789abc
TEAMS_CLIENT_SECRET=your-client-secret-here
TEAMS_TENANT_ID=87654321-4321-4321-4321-cba987654321

# Bot Framework
TEAMS_BOT_ID=12345678-1234-1234-1234-123456789abc
TEAMS_BOT_PASSWORD=your-client-secret-here

# Optional: Certificate authentication
TEAMS_CERTIFICATE_PATH=/path/to/cert.pem
TEAMS_PRIVATE_KEY_PATH=/path/to/key.pem

# Configuration
TEAMS_DEFAULT_TEAM_ID=your-default-team-id
TEAMS_DEFAULT_CHANNEL_ID=your-default-channel-id
TEAMS_NOTIFICATIONS_ENABLED=true
```

### Step 2: Update Configuration File

Edit `config/integrations.yaml`:

```yaml
teams:
  enabled: true

  # Authentication
  auth:
    client_id: ${TEAMS_CLIENT_ID}
    client_secret: ${TEAMS_CLIENT_SECRET}
    tenant_id: ${TEAMS_TENANT_ID}
    authority: https://login.microsoftonline.com/${TEAMS_TENANT_ID}

  # Bot configuration
  bot:
    id: ${TEAMS_BOT_ID}
    password: ${TEAMS_BOT_PASSWORD}
    endpoint: /api/teams/bot/messages

  # Default targets
  defaults:
    team_id: ${TEAMS_DEFAULT_TEAM_ID}
    channel_id: ${TEAMS_DEFAULT_CHANNEL_ID}

  # Notification settings
  notifications:
    error_alerts: true
    status_updates: true
    deployment_notifications: true
    mention_users: false

  # Rate limiting
  rate_limit:
    requests_per_minute: 30
    retry_attempts: 3
    backoff_multiplier: 2

  # Features
  features:
    adaptive_cards: true
    file_uploads: true
    message_threading: true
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

### Test 1: Verify Authentication

Test that your credentials work:

```bash
# Using OpenClaw CLI
openclaw teams auth test

# Using curl
curl -X POST http://localhost:8000/api/v1/teams/auth/test \
  -H "Content-Type: application/json"
```

Expected response:
```json
{
  "status": "authenticated",
  "tenant_id": "87654321-4321-4321-4321-cba987654321",
  "token_expires_in": 3599
}
```

### Test 2: Send a Test Message

Send a message to a Teams channel:

```bash
# Using CLI
openclaw teams send \
  --team "Your Team Name" \
  --channel "General" \
  --message "Hello from OpenClaw!"

# Using curl with API
curl -X POST http://localhost:8000/api/v1/teams/send \
  -H "Content-Type: application/json" \
  -d '{
    "team_id": "your-team-id",
    "channel_id": "your-channel-id",
    "message": "Hello from OpenClaw!"
  }'
```

### Test 3: Send Adaptive Card

Test rich card formatting:

```bash
curl -X POST http://localhost:8000/api/v1/teams/send-card \
  -H "Content-Type: application/json" \
  -d '{
    "team_id": "your-team-id",
    "channel_id": "your-channel-id",
    "card": {
      "type": "AdaptiveCard",
      "version": "1.4",
      "body": [
        {
          "type": "TextBlock",
          "text": "OpenClaw Notification",
          "weight": "Bolder",
          "size": "Large"
        },
        {
          "type": "TextBlock",
          "text": "This is a test of Adaptive Cards",
          "wrap": true
        }
      ],
      "actions": [
        {
          "type": "Action.OpenUrl",
          "title": "View Details",
          "url": "https://your-domain.com"
        }
      ]
    }
  }'
```

### Test 4: Bot Interaction

1. Open Teams and find your bot
2. Send a message: `help`
3. Verify you receive a response
4. Check OpenClaw logs:
   ```bash
   docker-compose logs -f api | grep teams
   ```

### Test 5: List Teams and Channels

```bash
# List all teams
openclaw teams list

# List channels in a team
openclaw teams channels --team-id "your-team-id"
```

## Common Issues and Troubleshooting

### Issue 1: "Authorization_RequestDenied" Error

**Symptoms**: API calls fail with authorization errors

**Solutions**:
- Verify admin consent has been granted for all permissions
- Check that the app registration is in the correct tenant
- Ensure the correct tenant ID is configured
- Verify the app has been added to the team

```bash
# Verify token acquisition
curl -X POST https://login.microsoftonline.com/${TEAMS_TENANT_ID}/oauth2/v2.0/token \
  -d "client_id=${TEAMS_CLIENT_ID}" \
  -d "client_secret=${TEAMS_CLIENT_SECRET}" \
  -d "scope=https://graph.microsoft.com/.default" \
  -d "grant_type=client_credentials"
```

### Issue 2: "ResourceNotFound" Error

**Symptoms**: Can't find team or channel

**Solutions**:
- Verify team ID and channel ID are correct
- Ensure the app has `Team.ReadBasic.All` permission
- Check that the team hasn't been deleted or archived
- Use Microsoft Graph Explorer to verify IDs

```bash
# Get team ID via Graph API
curl -H "Authorization: Bearer $TOKEN" \
  https://graph.microsoft.com/v1.0/groups?$filter=resourceProvisioningOptions/Any(x:x eq 'Team')
```

### Issue 3: Messages Not Appearing

**Symptoms**: API returns success but no message in Teams

**Solutions**:
- Verify the bot has been added to the team/channel
- Check that `ChannelMessage.Send` permission is granted
- Ensure channel ID format is correct (looks like `19:...@thread.tacv2`)
- Review Teams activity log for delivery failures

### Issue 4: "Forbidden" When Sending Messages

**Symptoms**: 403 Forbidden error on message send

**Solutions**:
- Ensure bot is installed in the target team
- Verify `ChannelMessage.Send` permission exists
- Check if the channel is moderated (bot may need moderation bypass)
- Re-grant admin consent for permissions

### Issue 5: Bot Not Responding to Messages

**Symptoms**: Bot receives messages but doesn't respond

**Solutions**:
- Verify messaging endpoint is publicly accessible
- Check endpoint returns 200 OK to Bot Framework
- Ensure HTTPS is properly configured
- Review bot service activity logs in Azure Portal
- Check OpenClaw webhook processing logs

```bash
# Test webhook endpoint
curl -X POST https://your-domain.com/api/teams/bot/messages \
  -H "Content-Type: application/json" \
  -d '{"type": "message", "text": "test"}'
```

### Issue 6: Token Expiration Issues

**Symptoms**: Intermittent authentication failures

**Solutions**:
- Implement token caching with refresh logic
- Check token expiry before each request
- Acquire new token when within 5 minutes of expiry

```python
# Example token refresh logic
def get_access_token():
    if not token_cache.is_valid():
        token_cache.refresh()
    return token_cache.get_token()
```

### Issue 7: Rate Limiting

**Symptoms**: "TooManyRequests" error (HTTP 429)

**Solutions**:
- Implement exponential backoff
- Respect `Retry-After` header
- Reduce request frequency
- Use batching for multiple operations

```yaml
# Adjust rate limits
teams:
  rate_limit:
    requests_per_minute: 15  # Reduced from 30
    retry_attempts: 5
    backoff_multiplier: 2
```

### Issue 8: Adaptive Cards Not Rendering

**Symptoms**: Cards show as plain text or error

**Solutions**:
- Validate JSON schema at [https://adaptivecards.io/designer](https://adaptivecards.io/designer)
- Ensure version is supported (1.0-1.5)
- Check for syntax errors in card JSON
- Verify attachment type is correctly set

### Issue 9: Multi-Tenant Issues

**Symptoms**: Works in one tenant but not others

**Solutions**:
- Verify app registration is multi-tenant
- Ensure each tenant has granted consent
- Check redirect URIs include all necessary domains
- Verify tenant-specific configuration

## Security Best Practices

### 1. Secure Credential Storage

```bash
# Use Azure Key Vault
TEAMS_CLIENT_SECRET="@Microsoft.KeyVault(SecretUri=https://your-vault.vault.azure.net/secrets/teams-secret/)"
```

### 2. Implement Token Validation

Always validate tokens received from Teams:

```python
import jwt
from jwt import PyJWKClient

def validate_teams_token(token):
    jwks_url = "https://login.microsoftonline.com/common/discovery/v2.0/keys"
    jwks_client = PyJWKClient(jwks_url)
    signing_key = jwks_client.get_signing_key_from_jwt(token)

    decoded = jwt.decode(
        token,
        signing_key.key,
        algorithms=["RS256"],
        audience=TEAMS_CLIENT_ID,
        issuer=f"https://sts.windows.net/{TEAMS_TENANT_ID}/"
    )
    return decoded
```

### 3. Use Managed Identity (Azure Hosted)

If running on Azure, use Managed Identity:

```python
from azure.identity import DefaultAzureCredential
from msgraph import GraphServiceClient

credential = DefaultAzureCredential()
client = GraphServiceClient(credentials=credential)
```

### 4. Audit Logging

Log all Teams interactions:

```yaml
teams:
  audit:
    enabled: true
    log_messages: true
    log_recipients: true
    retention_days: 90
```

### 5. Least Privilege

- Only request permissions you need
- Use delegated permissions when possible
- Review permissions quarterly
- Remove unused applications

## Advanced Configuration

### Message Extensions

For search-based message extensions:

```json
{
  "composeExtensions": [
    {
      "botId": "12345678-1234-1234-1234-123456789abc",
      "commands": [
        {
          "id": "searchQuery",
          "type": "query",
          "title": "Search OpenClaw",
          "description": "Search OpenClaw resources",
          "initialRun": false,
          "parameters": [
            {
              "name": "searchQuery",
              "title": "Search Query",
              "description": "Enter your search query"
            }
          ]
        }
      ]
    }
  ]
}
```

### Meeting Extensions

For apps in Teams meetings:

```json
{
  "configurableTabs": [
    {
      "configurationUrl": "https://your-domain.com/config",
      "scopes": ["groupchat"],
      "context": ["meetingChatTab", "meetingDetailsTab", "meetingStage"]
    }
  ]
}
```

### Activity Feed Notifications

Send notifications to users' activity feeds:

```bash
curl -X POST https://graph.microsoft.com/v1.0/teams/{team-id}/sendActivityNotification \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": {
      "source": "text",
      "value": "Deployment completed"
    },
    "activityType": "deploymentNotification",
    "previewText": {
      "content": "Your deployment has completed successfully"
    },
    "recipient": {
      "@odata.type": "microsoft.graph.aadUserNotificationRecipient",
      "userId": "user-id"
    }
  }'
```

## Additional Resources

- [Microsoft Graph API Documentation](https://learn.microsoft.com/en-us/graph/)
- [Teams App Development](https://learn.microsoft.com/en-us/microsoftteams/platform/)
- [Bot Framework Documentation](https://learn.microsoft.com/en-us/azure/bot-service/)
- [Adaptive Cards Designer](https://adaptivecards.io/designer/)
- [Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)
- [OpenClaw Teams Integration Source](../../packages/integrations/teams/)

## Support

For issues not covered in this guide:

1. Check OpenClaw logs: `docker-compose logs -f api`
2. Review Azure AD sign-in logs
3. Check Bot Framework activity logs
4. Search GitHub issues or create new one with:
   - Error messages and logs (redact secrets)
   - Configuration details
   - Steps to reproduce

---

**Last Updated**: February 2026
**Version**: 1.0.0
