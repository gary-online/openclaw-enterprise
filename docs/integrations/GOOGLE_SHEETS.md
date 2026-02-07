# Google Sheets Integration Guide

This guide provides comprehensive instructions for integrating OpenClaw Enterprise with Google Sheets, enabling your application to read data, write updates, create reports, and automate spreadsheet operations.

## Prerequisites

- Google account with access to Google Cloud Console
- OpenClaw Enterprise installation
- Basic understanding of Google Cloud Platform and service accounts
- Familiarity with Google Sheets basics

## Table of Contents

1. [Google Cloud Console Setup](#google-cloud-console-setup)
2. [Enabling Google Sheets API](#enabling-google-sheets-api)
3. [Creating Service Account](#creating-service-account)
4. [Generating JSON Credentials](#generating-json-credentials)
5. [Sharing Sheets with Service Account](#sharing-sheets-with-service-account)
6. [Configuring OpenClaw](#configuring-openclaw)
7. [Testing Read/Write Operations](#testing-readwrite-operations)
8. [Common Use Cases](#common-use-cases)
9. [Troubleshooting](#troubleshooting)

## Google Cloud Console Setup

### Step 1: Access Google Cloud Console

1. Navigate to [https://console.cloud.google.com](https://console.cloud.google.com)
2. Sign in with your Google account
3. Accept the Terms of Service if prompted

### Step 2: Create New Project

1. Click the project dropdown at the top of the page
2. Click **"New Project"**
3. Fill in project details:
   - **Project name**: `OpenClaw Sheets Integration`
   - **Organization**: Select your organization (or leave as "No organization")
   - **Location**: Your organization or "No organization"
4. Click **"Create"**

> **Screenshot Note**: The project creation takes a few seconds. You'll see a notification when it's ready.

### Step 3: Select Your Project

1. Click the project dropdown again
2. Select your newly created project: `OpenClaw Sheets Integration`
3. Verify the project name appears in the top bar

## Enabling Google Sheets API

Google Sheets API must be enabled before you can use it.

### Step 1: Access API Library

1. In the left sidebar menu, click **"APIs & Services"**
2. Click **"Library"** or **"Enable APIs and Services"**
3. You'll see the API Library with thousands of Google APIs

### Step 2: Enable Google Sheets API

1. In the search bar, type: `Google Sheets API`
2. Click on **"Google Sheets API"** from the results
3. Click the **"Enable"** button
4. Wait for the API to be enabled (usually takes a few seconds)

> **Note**: You should see a confirmation that the API is enabled, and you'll be redirected to the API overview page.

### Step 3: Enable Google Drive API (Recommended)

For additional functionality like file management:

1. Go back to **API Library**
2. Search for `Google Drive API`
3. Click **"Enable"**

> **Why Drive API?** While Sheets API handles spreadsheet operations, Drive API is useful for creating, copying, and managing sheet files.

### Step 4: Verify APIs are Enabled

1. Go to **APIs & Services** > **Enabled APIs & services**
2. Confirm you see:
   - Google Sheets API
   - Google Drive API (if enabled)

## Creating Service Account

Service accounts allow your application to authenticate without user interaction.

### Step 1: Access Service Accounts

1. Go to **APIs & Services** > **Credentials**
2. Click **"+ Create Credentials"** at the top
3. Select **"Service account"** from the dropdown

### Step 2: Configure Service Account Details

**Page 1: Service account details**

1. **Service account name**: `openclaw-sheets-service`
2. **Service account ID**: Auto-generated (e.g., `openclaw-sheets-service@project-id.iam.gserviceaccount.com`)
3. **Service account description**: `Service account for OpenClaw Enterprise to access Google Sheets`
4. Click **"Create and Continue"**

**Page 2: Grant this service account access to project** (Optional)

1. **Role**: You can skip this for now or select:
   - **Basic** > **Editor** (for broader access)
   - Or leave empty if you'll manage access per-sheet
2. Click **"Continue"**

**Page 3: Grant users access to this service account** (Optional)

1. Skip this section unless you want other users to manage the service account
2. Click **"Done"**

### Step 3: Note the Service Account Email

After creation, you'll see your service account listed. Note the email address:

```
openclaw-sheets-service@your-project-id.iam.gserviceaccount.com
```

> **Important**: You'll need this email to share sheets with the service account.

## Generating JSON Credentials

The JSON credentials file contains the private key for authentication.

### Step 1: Create Key

1. In **APIs & Services** > **Credentials**, scroll to **Service Accounts**
2. Click on your service account: `openclaw-sheets-service`
3. Go to the **Keys** tab
4. Click **"Add Key"** > **"Create new key"**

### Step 2: Select Key Type

1. Choose **JSON** format (recommended)
2. Click **"Create"**

> **Important**: The JSON file will automatically download to your computer. This file contains sensitive credentials!

### Step 3: Secure the Credentials File

The downloaded file looks like this:

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "abc123def456...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "openclaw-sheets-service@your-project-id.iam.gserviceaccount.com",
  "client_id": "123456789012345678901",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/..."
}
```

**Security Best Practices**:

1. **Never commit to version control**
   ```bash
   # Add to .gitignore
   echo "google-credentials.json" >> .gitignore
   ```

2. **Set restrictive file permissions**
   ```bash
   chmod 600 google-credentials.json
   ```

3. **Store in secure location**
   ```bash
   # Move to secure config directory
   mkdir -p /etc/openclaw/credentials
   mv google-credentials.json /etc/openclaw/credentials/
   chmod 600 /etc/openclaw/credentials/google-credentials.json
   ```

4. **Use environment variable for path**
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS=/etc/openclaw/credentials/google-credentials.json
   ```

### Step 4: Alternative - Use Secret Manager

For production, consider using Google Secret Manager:

1. Enable Secret Manager API
2. Store credentials as a secret
3. Grant service account access to read the secret

```bash
# Create secret
gcloud secrets create openclaw-sheets-credentials \
  --data-file=google-credentials.json

# Grant access
gcloud secrets add-iam-policy-binding openclaw-sheets-credentials \
  --member="serviceAccount:openclaw-sheets-service@your-project-id.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

## Sharing Sheets with Service Account

Service accounts need explicit access to each spreadsheet.

### Method 1: Share via Google Sheets UI (Easiest)

1. Open your Google Sheet
2. Click the **"Share"** button (top right)
3. In the "Add people and groups" field, enter the service account email:
   ```
   openclaw-sheets-service@your-project-id.iam.gserviceaccount.com
   ```
4. Set permission level:
   - **Viewer**: Read-only access
   - **Commenter**: Can comment but not edit
   - **Editor**: Full read/write access
5. **Uncheck** "Notify people" (service accounts don't receive emails)
6. Click **"Share"** or **"Send"**

> **Screenshot Note**: The service account email will appear in the share list with a robot icon.

### Method 2: Share via Google Drive API

Programmatically share sheets:

```bash
# Using OpenClaw CLI
openclaw sheets share \
  --sheet-id "1abc123def456..." \
  --email "openclaw-sheets-service@your-project-id.iam.gserviceaccount.com" \
  --role "writer"

# Using curl
curl -X POST \
  "https://www.googleapis.com/drive/v3/files/SHEET_ID/permissions" \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "writer",
    "type": "user",
    "emailAddress": "openclaw-sheets-service@your-project-id.iam.gserviceaccount.com"
  }'
```

### Method 3: Domain-Wide Delegation (G Workspace Only)

For Google Workspace, enable domain-wide delegation to access all sheets:

1. Go to service account settings
2. Click **"Show domain-wide delegation"**
3. Click **"Enable Google Workspace Domain-wide Delegation"**
4. Note the **Client ID**
5. In Google Admin Console:
   - Go to **Security** > **API Controls** > **Domain-wide Delegation**
   - Click **"Add new"**
   - Enter Client ID
   - Add OAuth scopes:
     ```
     https://www.googleapis.com/auth/spreadsheets
     https://www.googleapis.com/auth/drive
     ```

### Getting the Sheet ID

The Sheet ID is in the URL:

```
https://docs.google.com/spreadsheets/d/1abc123def456ghi789/edit
                                      ^^^^^^^^^^^^^^^^^
                                      This is the Sheet ID
```

## Configuring OpenClaw

### Step 1: Set Environment Variables

Create or update your `.env` file:

```bash
# Google Sheets Integration
GOOGLE_SHEETS_ENABLED=true

# Credentials
GOOGLE_APPLICATION_CREDENTIALS=/etc/openclaw/credentials/google-credentials.json

# Or use inline JSON (not recommended for production)
GOOGLE_CREDENTIALS_JSON='{"type":"service_account",...}'

# Default sheet (optional)
GOOGLE_SHEETS_DEFAULT_SHEET_ID=1abc123def456ghi789

# Configuration
GOOGLE_SHEETS_BATCH_SIZE=1000
GOOGLE_SHEETS_CACHE_TTL=300
```

### Step 2: Update Configuration File

Edit `config/integrations.yaml`:

```yaml
google_sheets:
  enabled: true

  # Authentication
  auth:
    # Path to service account JSON file
    credentials_file: ${GOOGLE_APPLICATION_CREDENTIALS}

    # Or use JSON directly (for containerized environments)
    credentials_json: ${GOOGLE_CREDENTIALS_JSON}

    # OAuth scopes
    scopes:
      - https://www.googleapis.com/auth/spreadsheets
      - https://www.googleapis.com/auth/drive.file

  # Default spreadsheet
  defaults:
    spreadsheet_id: ${GOOGLE_SHEETS_DEFAULT_SHEET_ID}
    sheet_name: Sheet1

  # API settings
  api:
    # Rate limiting
    requests_per_second: 10
    requests_per_minute: 300

    # Retry configuration
    retry_attempts: 3
    retry_backoff_multiplier: 2
    retry_max_wait: 60

    # Timeouts
    timeout: 30
    read_timeout: 60

  # Batch operations
  batch:
    enabled: true
    size: 1000
    auto_flush: true
    flush_interval: 5  # seconds

  # Caching
  cache:
    enabled: true
    ttl: 300  # seconds
    max_size: 100  # number of sheets

  # Data processing
  processing:
    # Parse settings
    parse_dates: true
    parse_numbers: true
    empty_as_null: true

    # Formatting
    maintain_formulas: true
    preserve_formatting: false

  # Features
  features:
    auto_create_sheets: true
    auto_resize_columns: true
    header_row: true
    freeze_header: true
```

### Step 3: Install Python Dependencies

If using Python SDK:

```bash
# Install Google API client
pip install google-auth google-auth-oauthlib google-auth-httplib2 google-api-python-client

# Or add to requirements.txt
echo "google-api-python-client>=2.0.0" >> requirements.txt
echo "google-auth>=2.0.0" >> requirements.txt
pip install -r requirements.txt
```

### Step 4: Restart Services

```bash
# Restart OpenClaw services
docker-compose restart api worker

# Or if running directly
systemctl restart openclaw-api
systemctl restart openclaw-worker
```

## Testing Read/Write Operations

### Test 1: Verify Authentication

Test that credentials work:

```bash
# Using OpenClaw CLI
openclaw sheets test-auth

# Expected output:
# ✓ Authentication successful
# ✓ Service account: openclaw-sheets-service@project-id.iam.gserviceaccount.com
# ✓ Sheets API enabled
```

### Test 2: List Accessible Sheets

```bash
# List all sheets the service account can access
openclaw sheets list

# Expected output:
# ID: 1abc123... | Name: Sales Data | Modified: 2026-02-07
# ID: 2def456... | Name: Inventory | Modified: 2026-02-06
```

### Test 3: Read Data from Sheet

```bash
# Read specific range
openclaw sheets read \
  --sheet-id "1abc123def456ghi789" \
  --range "Sheet1!A1:D10"

# Read entire sheet
openclaw sheets read \
  --sheet-id "1abc123def456ghi789" \
  --sheet "Sheet1"

# Read with headers
openclaw sheets read \
  --sheet-id "1abc123def456ghi789" \
  --range "Sheet1!A:D" \
  --headers
```

**Example output**:

```json
{
  "values": [
    ["Name", "Email", "Status", "Score"],
    ["John Doe", "john@example.com", "Active", "95"],
    ["Jane Smith", "jane@example.com", "Active", "87"]
  ],
  "range": "Sheet1!A1:D3"
}
```

### Test 4: Write Data to Sheet

```bash
# Write to specific range
openclaw sheets write \
  --sheet-id "1abc123def456ghi789" \
  --range "Sheet1!A1:B2" \
  --data '[["Name","Email"],["Test User","test@example.com"]]'

# Append to sheet
openclaw sheets append \
  --sheet-id "1abc123def456ghi789" \
  --range "Sheet1!A:B" \
  --data '[["New User","new@example.com"]]'

# Write from JSON file
openclaw sheets write \
  --sheet-id "1abc123def456ghi789" \
  --range "Sheet1!A1" \
  --file data.json
```

### Test 5: Update Cells

```bash
# Update single cell
openclaw sheets update \
  --sheet-id "1abc123def456ghi789" \
  --range "Sheet1!A1" \
  --value "Updated Header"

# Update multiple cells
openclaw sheets update \
  --sheet-id "1abc123def456ghi789" \
  --range "Sheet1!A1:B2" \
  --data '[["Header 1","Header 2"],["Value 1","Value 2"]]'

# Update with formula
openclaw sheets update \
  --sheet-id "1abc123def456ghi789" \
  --range "Sheet1!C2" \
  --value "=SUM(A2:B2)" \
  --formula
```

### Test 6: Batch Operations

```bash
# Batch read multiple ranges
openclaw sheets batch-read \
  --sheet-id "1abc123def456ghi789" \
  --ranges "Sheet1!A:A" "Sheet1!B:B" "Sheet2!A:Z"

# Batch write to multiple ranges
openclaw sheets batch-write \
  --sheet-id "1abc123def456ghi789" \
  --data '{
    "Sheet1!A1": [["Header"]],
    "Sheet1!A2": [["Data"]],
    "Sheet2!A1": [["Other Sheet"]]
  }'
```

### Test 7: Formatting Operations

```bash
# Format cells (bold header)
openclaw sheets format \
  --sheet-id "1abc123def456ghi789" \
  --range "Sheet1!A1:D1" \
  --bold \
  --background "#4285F4" \
  --color "#FFFFFF"

# Auto-resize columns
openclaw sheets resize-columns \
  --sheet-id "1abc123def456ghi789" \
  --sheet "Sheet1"

# Freeze header row
openclaw sheets freeze \
  --sheet-id "1abc123def456ghi789" \
  --rows 1
```

### Test 8: Create New Sheet

```bash
# Create new spreadsheet
openclaw sheets create \
  --title "OpenClaw Report" \
  --sheets "Data,Summary,Charts"

# Create new tab in existing spreadsheet
openclaw sheets add-sheet \
  --sheet-id "1abc123def456ghi789" \
  --name "New Tab"
```

## Common Use Cases

### Use Case 1: Export Database to Sheets

```python
from openclaw.integrations.google_sheets import SheetsClient

# Initialize client
sheets = SheetsClient()

# Get data from database
data = database.query("SELECT name, email, created_at FROM users")

# Prepare data with headers
sheet_data = [["Name", "Email", "Created"]]
sheet_data.extend([[row.name, row.email, row.created_at] for row in data])

# Write to sheet
sheets.write(
    spreadsheet_id="1abc123def456ghi789",
    range="Users!A1",
    values=sheet_data
)
```

### Use Case 2: Import Sheet Data to Database

```python
# Read from sheet
data = sheets.read(
    spreadsheet_id="1abc123def456ghi789",
    range="Users!A2:C",  # Skip header row
    value_render_option="UNFORMATTED_VALUE"
)

# Import to database
for row in data.get('values', []):
    if len(row) >= 3:
        database.insert('users', {
            'name': row[0],
            'email': row[1],
            'status': row[2]
        })
```

### Use Case 3: Generate Report

```python
# Create new spreadsheet for report
result = sheets.create(title="Monthly Report - Feb 2026")
spreadsheet_id = result['spreadsheetId']

# Write summary data
sheets.write(
    spreadsheet_id=spreadsheet_id,
    range="Summary!A1",
    values=[
        ["Metric", "Value"],
        ["Total Users", 1245],
        ["Active Users", 892],
        ["Revenue", "$45,230"]
    ]
)

# Format header
sheets.format(
    spreadsheet_id=spreadsheet_id,
    range="Summary!A1:B1",
    bold=True,
    background_color="#4285F4",
    text_color="#FFFFFF"
)

# Share with stakeholders
sheets.share(
    spreadsheet_id=spreadsheet_id,
    email="manager@company.com",
    role="reader"
)
```

### Use Case 4: Real-Time Dashboard

```python
import time

def update_dashboard():
    # Get current metrics
    metrics = get_current_metrics()

    # Update sheet
    sheets.update(
        spreadsheet_id="1abc123def456ghi789",
        range="Dashboard!B2:B5",
        values=[
            [metrics['users']],
            [metrics['revenue']],
            [metrics['orders']],
            [metrics['conversion']]
        ]
    )

    # Update timestamp
    sheets.update(
        spreadsheet_id="1abc123def456ghi789",
        range="Dashboard!B1",
        values=[[f"Last Updated: {time.strftime('%Y-%m-%d %H:%M:%S')}"]]
    )

# Run every 5 minutes
while True:
    update_dashboard()
    time.sleep(300)
```

### Use Case 5: Data Validation

```python
# Read data from sheet
data = sheets.read(
    spreadsheet_id="1abc123def456ghi789",
    range="Data!A2:D"
)

# Validate each row
errors = []
for i, row in enumerate(data.get('values', []), start=2):
    if len(row) < 4:
        errors.append(f"Row {i}: Missing columns")
    elif not validate_email(row[1]):
        errors.append(f"Row {i}: Invalid email")

# Write errors to sheet
if errors:
    sheets.write(
        spreadsheet_id="1abc123def456ghi789",
        range="Errors!A1",
        values=[["Row", "Error"]] + [[e.split(':')[0], e.split(':')[1]] for e in errors]
    )
```

### Use Case 6: Scheduled Backup

```python
from datetime import datetime

def backup_to_sheets():
    # Get data
    data = database.export_data()

    # Create backup sheet
    date_str = datetime.now().strftime("%Y-%m-%d")
    result = sheets.create(title=f"Backup - {date_str}")

    # Write data
    for table_name, table_data in data.items():
        sheets.add_sheet(
            spreadsheet_id=result['spreadsheetId'],
            title=table_name
        )

        sheets.write(
            spreadsheet_id=result['spreadsheetId'],
            range=f"{table_name}!A1",
            values=table_data
        )

    return result['spreadsheetId']

# Run daily backup
backup_id = backup_to_sheets()
print(f"Backup created: https://docs.google.com/spreadsheets/d/{backup_id}")
```

## Troubleshooting

### Issue 1: "The caller does not have permission"

**Symptoms**: 403 error when accessing sheets

**Solutions**:
- Verify the sheet is shared with the service account email
- Check share permissions (Viewer, Editor)
- Ensure the service account email is exactly correct
- Wait a few minutes after sharing (permissions may take time to propagate)

```bash
# Verify sharing
openclaw sheets check-permissions \
  --sheet-id "1abc123def456ghi789"
```

### Issue 2: "API has not been enabled"

**Symptoms**: 403 error about API not enabled

**Solutions**:
- Go to Google Cloud Console
- Navigate to **APIs & Services** > **Enabled APIs**
- Verify **Google Sheets API** is enabled
- Enable it if not already enabled
- Wait a few minutes for changes to propagate

```bash
# Enable via gcloud CLI
gcloud services enable sheets.googleapis.com --project=your-project-id
```

### Issue 3: "Invalid credentials"

**Symptoms**: Authentication fails

**Solutions**:
- Verify credentials file path is correct
- Check JSON file is not corrupted
- Ensure JSON contains valid service account key
- Verify file permissions allow reading

```bash
# Validate JSON file
python -c "import json; json.load(open('google-credentials.json'))"

# Check file permissions
ls -la /etc/openclaw/credentials/google-credentials.json

# Test authentication
openclaw sheets test-auth --verbose
```

### Issue 4: "Rate limit exceeded"

**Symptoms**: 429 error from API

**Solutions**:
- Implement exponential backoff
- Reduce request frequency
- Use batch operations instead of individual requests
- Enable caching

```yaml
# Adjust rate limits
google_sheets:
  api:
    requests_per_second: 5  # Reduced from 10
    retry_attempts: 5
    retry_backoff_multiplier: 2
```

**Google Sheets API Limits**:
- 300 read requests per minute per project
- 300 write requests per minute per project
- 500 requests per 100 seconds per user

### Issue 5: "Unable to parse range"

**Symptoms**: Invalid range error

**Solutions**:
- Use A1 notation: `Sheet1!A1:D10`
- Include sheet name if multiple sheets exist
- Verify sheet name is correct (case-sensitive)
- Use single quotes for sheet names with spaces: `'My Sheet'!A1`

```bash
# Valid range formats
Sheet1!A1:D10       # Standard range
Sheet1!A:D          # Entire columns
Sheet1!1:10         # Entire rows
'My Sheet'!A1       # Sheet with spaces
Sheet1              # Entire sheet
```

### Issue 6: Data Not Updating

**Symptoms**: Writes succeed but data doesn't appear

**Solutions**:
- Check if writing to correct sheet and range
- Verify data format is correct (2D array)
- Refresh the spreadsheet in browser
- Check if sheet is protected
- Verify service account has Editor permissions

```python
# Verify write operation
response = sheets.write(
    spreadsheet_id="1abc123def456ghi789",
    range="Sheet1!A1",
    values=[["Test"]]
)
print(f"Updated cells: {response.get('updatedCells')}")
```

### Issue 7: "Requested entity was not found"

**Symptoms**: 404 error for sheet

**Solutions**:
- Verify spreadsheet ID is correct
- Check that sheet hasn't been deleted
- Ensure service account has access
- Verify sheet ID is from the URL, not the title

```bash
# Test sheet access
openclaw sheets info --sheet-id "1abc123def456ghi789"
```

### Issue 8: Timeout Errors

**Symptoms**: Operations timeout

**Solutions**:
- Increase timeout settings
- Use smaller batch sizes
- Implement retry logic
- Check network connectivity

```yaml
google_sheets:
  api:
    timeout: 60  # Increased from 30
    read_timeout: 120
```

### Issue 9: Special Characters Not Displaying

**Symptoms**: Characters appear as ?? or boxes

**Solutions**:
- Ensure UTF-8 encoding
- Use Unicode strings in Python 3
- Verify data source encoding

```python
# Ensure UTF-8
values = [["Unicode: \u2713, \u2717, \u2022"]]
sheets.write(spreadsheet_id=sheet_id, range="A1", values=values)
```

### Issue 10: Formulas Not Calculating

**Symptoms**: Formulas show as text

**Solutions**:
- Use `USER_ENTERED` value input option (preserves formulas)
- Don't use `RAW` for formulas
- Verify formula syntax

```python
# Correct way to write formulas
sheets.write(
    spreadsheet_id=sheet_id,
    range="C2",
    values=[["=SUM(A2:B2)"]],
    value_input_option="USER_ENTERED"  # Important!
)
```

## Advanced Features

### Conditional Formatting

```python
# Add conditional formatting rule
sheets.add_conditional_format(
    spreadsheet_id=sheet_id,
    sheet_id=0,
    range_="A2:A100",
    rule={
        "condition": {
            "type": "NUMBER_GREATER",
            "values": [{"userEnteredValue": "100"}]
        },
        "format": {
            "backgroundColor": {"red": 0, "green": 1, "blue": 0}
        }
    }
)
```

### Data Validation

```python
# Add dropdown validation
sheets.add_data_validation(
    spreadsheet_id=sheet_id,
    range="D2:D100",
    validation={
        "condition": {
            "type": "ONE_OF_LIST",
            "values": [
                {"userEnteredValue": "Active"},
                {"userEnteredValue": "Inactive"},
                {"userEnteredValue": "Pending"}
            ]
        },
        "strict": True,
        "showCustomUi": True
    }
)
```

### Charts and Graphs

```python
# Create chart
sheets.add_chart(
    spreadsheet_id=sheet_id,
    sheet_id=0,
    chart={
        "spec": {
            "title": "Sales by Month",
            "basicChart": {
                "chartType": "COLUMN",
                "legendPosition": "BOTTOM_LEGEND",
                "axis": [
                    {"position": "BOTTOM_AXIS", "title": "Month"},
                    {"position": "LEFT_AXIS", "title": "Sales"}
                ],
                "domains": [{"domain": {"sourceRange": {"sources": [{"sheetId": 0, "startRowIndex": 0, "endRowIndex": 12, "startColumnIndex": 0, "endColumnIndex": 1}]}}}],
                "series": [{"series": {"sourceRange": {"sources": [{"sheetId": 0, "startRowIndex": 0, "endRowIndex": 12, "startColumnIndex": 1, "endColumnIndex": 2}]}}}]
            }
        },
        "position": {
            "overlayPosition": {
                "anchorCell": {"sheetId": 0, "rowIndex": 0, "columnIndex": 3}
            }
        }
    }
)
```

### Protected Ranges

```python
# Protect header row
sheets.protect_range(
    spreadsheet_id=sheet_id,
    sheet_id=0,
    range="A1:Z1",
    description="Header row - do not edit"
)
```

## Performance Optimization

### 1. Batch Operations

```python
# Bad: Multiple individual writes
for row in data:
    sheets.write(sheet_id, f"A{i}", [[row]])

# Good: Single batch write
sheets.write(sheet_id, "A1", data)
```

### 2. Caching

```python
# Cache frequently accessed data
from functools import lru_cache

@lru_cache(maxsize=100)
def get_sheet_data(sheet_id, range_name):
    return sheets.read(sheet_id, range_name)
```

### 3. Async Operations

```python
import asyncio

async def update_multiple_sheets(sheet_updates):
    tasks = [
        sheets.write_async(sid, r, v)
        for sid, r, v in sheet_updates
    ]
    await asyncio.gather(*tasks)
```

### 4. Connection Pooling

```yaml
google_sheets:
  connection_pool:
    size: 10
    timeout: 30
    max_lifetime: 3600
```

## Security Best Practices

### 1. Credential Rotation

```bash
# Rotate service account keys every 90 days
# Create new key
gcloud iam service-accounts keys create new-key.json \
  --iam-account openclaw-sheets-service@project-id.iam.gserviceaccount.com

# Update configuration
# Delete old key
gcloud iam service-accounts keys delete OLD_KEY_ID \
  --iam-account openclaw-sheets-service@project-id.iam.gserviceaccount.com
```

### 2. Least Privilege Access

```yaml
# Only grant necessary permissions
- Use Viewer role when read-only access is sufficient
- Use Editor only when write access is needed
- Avoid Owner role for service accounts
```

### 3. Audit Logging

```yaml
google_sheets:
  audit:
    enabled: true
    log_reads: true
    log_writes: true
    log_shares: true
```

### 4. Data Encryption

```python
# Encrypt sensitive data before writing
from cryptography.fernet import Fernet

key = Fernet.generate_key()
cipher = Fernet(key)

# Encrypt
encrypted = cipher.encrypt(sensitive_data.encode())
sheets.write(sheet_id, "A1", [[encrypted.decode()]])

# Decrypt
decrypted = cipher.decrypt(encrypted)
```

## Additional Resources

- [Google Sheets API Documentation](https://developers.google.com/sheets/api)
- [Google Sheets API Python Quickstart](https://developers.google.com/sheets/api/quickstart/python)
- [Service Account Documentation](https://cloud.google.com/iam/docs/service-accounts)
- [API Rate Limits](https://developers.google.com/sheets/api/limits)
- [A1 Notation](https://developers.google.com/sheets/api/guides/concepts#cell)
- [OpenClaw Sheets Integration Source](../../packages/integrations/google-sheets/)

## Support

For issues not covered in this guide:

1. Check logs: `docker-compose logs -f api | grep sheets`
2. Enable debug mode:
   ```yaml
   google_sheets:
     debug: true
     log_level: DEBUG
   ```
3. Test with Google's API Explorer: [https://developers.google.com/sheets/api/reference/rest](https://developers.google.com/sheets/api/reference/rest)
4. Search GitHub issues or create new one with:
   - Error messages
   - Service account configuration (redact private key)
   - Steps to reproduce

---

**Last Updated**: February 2026
**Version**: 1.0.0
