#!/bin/bash
# customize-workspace.sh
# Interactive script to customize workspace template for a specific customer
# Usage: ./customize-workspace.sh [customer_name]

set -euo pipefail

# Escape special characters for safe sed replacement
escape_sed() {
    printf '%s' "$1" | sed -e 's/[\/&!#]/\\&/g'
}

# Color output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}OpenClaw Workspace Customization${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Get customer name if not provided
if [ -z "$1" ]; then
    read -p "Customer name (lowercase, no spaces): " CUSTOMER_NAME
else
    CUSTOMER_NAME=$1
fi

# Validate customer name
if ! [[ "$CUSTOMER_NAME" =~ ^[a-z0-9-]+$ ]]; then
    echo "Error: Customer name must be lowercase alphanumeric with hyphens only"
    exit 1
fi

echo -e "${GREEN}Customizing workspace for: $CUSTOMER_NAME${NC}"
echo ""

# Create output directory
OUTPUT_DIR="design-partners/${CUSTOMER_NAME}/workspace"
mkdir -p "$OUTPUT_DIR"

# Copy templates
echo "Copying workspace templates..."
cp -r workspace-template/* "$OUTPUT_DIR/"

echo ""
echo -e "${YELLOW}Please provide the following information:${NC}"
echo "(Press Enter to skip optional fields)"
echo ""

# Gather customer information
read -p "Customer full name (e.g., Acme Corporation): " CUSTOMER_FULL_NAME
read -p "Customer industry (e.g., Real Estate, Consulting): " CUSTOMER_INDUSTRY
read -p "Primary use case (e.g., Email triage, Lead research): " PRIMARY_USE_CASE
read -p "Company size (number of employees): " COMPANY_SIZE
read -p "Company stage (Startup/Growth/Enterprise): " COMPANY_STAGE

echo ""
read -p "Primary user name: " USER_NAME
read -p "Primary user role (e.g., CEO, VP Sales): " USER_ROLE
read -p "Primary user email: " USER_EMAIL
read -p "User preferred name (nickname): " PREFERRED_NAME

echo ""
read -p "Working hours (e.g., Mon-Fri 9AM-6PM EST): " WORKING_HOURS
read -p "Timezone (e.g., EST, PST, UTC): " TIMEZONE
read -p "Preferred urgent channel (Slack/Email/Phone): " URGENT_CHANNEL
read -p "Preferred update channel (Slack/Email): " UPDATE_CHANNEL

echo ""
read -p "Communication tone (Professional/Friendly/Formal/Casual): " COMMUNICATION_TONE
read -p "Verbosity level (Concise/Balanced/Detailed): " VERBOSITY_LEVEL
read -p "Proactivity level (Reactive/Moderate/Proactive): " PROACTIVITY_LEVEL

echo ""
read -p "AI assistant name (default: OpenClaw Assistant): " AI_NAME
AI_NAME=${AI_NAME:-"OpenClaw Assistant for ${CUSTOMER_FULL_NAME}"}

read -p "AI role (default: AI-powered automation assistant): " AI_ROLE
AI_ROLE=${AI_ROLE:-"AI-powered automation assistant"}

# Set deployment date
DEPLOYMENT_DATE=$(date +%Y-%m-%d)

# Set default values for optional fields
CUSTOMER_FULL_NAME=${CUSTOMER_FULL_NAME:-"$CUSTOMER_NAME"}
CUSTOMER_INDUSTRY=${CUSTOMER_INDUSTRY:-"[To be configured]"}
PRIMARY_USE_CASE=${PRIMARY_USE_CASE:-"[To be configured]"}
COMPANY_SIZE=${COMPANY_SIZE:-"[To be configured]"}
COMPANY_STAGE=${COMPANY_STAGE:-"[To be configured]"}
USER_NAME=${USER_NAME:-"[To be configured]"}
USER_ROLE=${USER_ROLE:-"[To be configured]"}
USER_EMAIL=${USER_EMAIL:-"[To be configured]"}
PREFERRED_NAME=${PREFERRED_NAME:-"$USER_NAME"}
WORKING_HOURS=${WORKING_HOURS:-"[To be configured]"}
TIMEZONE=${TIMEZONE:-"[To be configured]"}
URGENT_CHANNEL=${URGENT_CHANNEL:-"Slack"}
UPDATE_CHANNEL=${UPDATE_CHANNEL:-"Email"}
COMMUNICATION_TONE=${COMMUNICATION_TONE:-"Professional but friendly"}
VERBOSITY_LEVEL=${VERBOSITY_LEVEL:-"Concise"}
PROACTIVITY_LEVEL=${PROACTIVITY_LEVEL:-"Moderate"}

echo ""
echo -e "${BLUE}Customizing workspace files...${NC}"

# Function to replace placeholders in a file
customize_file() {
    local file=$1
    echo "  - $file"

    sed -i "s/\[CUSTOMER_NAME\]/$(escape_sed "$CUSTOMER_FULL_NAME")/g" "$file"
    sed -i "s/\[CUSTOMER_INDUSTRY\]/$(escape_sed "$CUSTOMER_INDUSTRY")/g" "$file"
    sed -i "s/\[PRIMARY_USE_CASE\]/$(escape_sed "$PRIMARY_USE_CASE")/g" "$file"
    sed -i "s/\[COMPANY_SIZE\]/$(escape_sed "$COMPANY_SIZE")/g" "$file"
    sed -i "s/\[COMPANY_STAGE\]/$(escape_sed "$COMPANY_STAGE")/g" "$file"
    sed -i "s/\[USER_NAME\]/$(escape_sed "$USER_NAME")/g" "$file"
    sed -i "s/\[USER_ROLE\]/$(escape_sed "$USER_ROLE")/g" "$file"
    sed -i "s/\[USER_EMAIL\]/$(escape_sed "$USER_EMAIL")/g" "$file"
    sed -i "s/\[PREFERRED_NAME\]/$(escape_sed "$PREFERRED_NAME")/g" "$file"
    sed -i "s/\[WORKING_HOURS\]/$(escape_sed "$WORKING_HOURS")/g" "$file"
    sed -i "s/\[TIMEZONE\]/$(escape_sed "$TIMEZONE")/g" "$file"
    sed -i "s/\[PREFERRED_URGENT_CHANNEL\]/$(escape_sed "$URGENT_CHANNEL")/g" "$file"
    sed -i "s/\[PREFERRED_UPDATE_CHANNEL\]/$(escape_sed "$UPDATE_CHANNEL")/g" "$file"
    sed -i "s/\[COMMUNICATION_TONE\]/$(escape_sed "$COMMUNICATION_TONE")/g" "$file"
    sed -i "s/\[VERBOSITY_LEVEL\]/$(escape_sed "$VERBOSITY_LEVEL")/g" "$file"
    sed -i "s/\[PROACTIVITY_LEVEL\]/$(escape_sed "$PROACTIVITY_LEVEL")/g" "$file"
    sed -i "s/\[AI_NAME\]/$(escape_sed "$AI_NAME")/g" "$file"
    sed -i "s/\[AI_ROLE\]/$(escape_sed "$AI_ROLE")/g" "$file"
    sed -i "s/\[DEPLOYMENT_DATE\]/$(escape_sed "$DEPLOYMENT_DATE")/g" "$file"
    sed -i "s/\[DATE\]/$(escape_sed "$DEPLOYMENT_DATE")/g" "$file"
    sed -i "s/\[LAST_UPDATED\]/$(escape_sed "$DEPLOYMENT_DATE")/g" "$file"
    sed -i "s/\[STATUS\]/To be configured/g" "$file"
}

# Customize all workspace files
customize_file "$OUTPUT_DIR/AGENTS.md"
customize_file "$OUTPUT_DIR/SOUL.md"
customize_file "$OUTPUT_DIR/IDENTITY.md"
customize_file "$OUTPUT_DIR/TOOLS.md"
customize_file "$OUTPUT_DIR/USER.md"
customize_file "$OUTPUT_DIR/README.md"

# Create customer summary
SUMMARY_FILE="design-partners/${CUSTOMER_NAME}/customer-summary.md"
cat > "$SUMMARY_FILE" <<EOF
# $CUSTOMER_FULL_NAME - Customer Summary

## Basic Information
- **Customer ID:** $CUSTOMER_NAME
- **Full Name:** $CUSTOMER_FULL_NAME
- **Industry:** $CUSTOMER_INDUSTRY
- **Size:** $COMPANY_SIZE employees
- **Stage:** $COMPANY_STAGE
- **Deployment Date:** $DEPLOYMENT_DATE

## Primary Contact
- **Name:** $USER_NAME
- **Role:** $USER_ROLE
- **Email:** $USER_EMAIL
- **Preferred Name:** $PREFERRED_NAME

## Use Case
**Primary:** $PRIMARY_USE_CASE

## Configuration
- **Working Hours:** $WORKING_HOURS ($TIMEZONE)
- **Communication Tone:** $COMMUNICATION_TONE
- **Verbosity:** $VERBOSITY_LEVEL
- **Proactivity:** $PROACTIVITY_LEVEL
- **AI Name:** $AI_NAME

## Workspace Location
- **Customized workspace:** design-partners/${CUSTOMER_NAME}/workspace/
- **VM Info:** design-partners/${CUSTOMER_NAME}/vm-info.txt
- **Access Instructions:** design-partners/${CUSTOMER_NAME}/access-instructions.txt

## Next Steps
- [ ] Deploy VM (run deploy-design-partner.sh)
- [ ] Transfer customized workspace to VM
- [ ] Configure credentials
- [ ] Schedule onboarding call
- [ ] Test end-to-end

## Notes
*Add any additional customer-specific notes here*

---
Created: $DEPLOYMENT_DATE
EOF

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Customization Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "Customized workspace created at:"
echo "  $OUTPUT_DIR/"
echo ""
echo "Customer summary created at:"
echo "  $SUMMARY_FILE"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "  1. Review customized files in $OUTPUT_DIR/"
echo "  2. Make any manual adjustments if needed"
echo "  3. Deploy VM: ./deploy-design-partner.sh $CUSTOMER_NAME $USER_EMAIL"
echo "  4. Transfer workspace to VM during deployment"
echo ""
echo -e "${BLUE}Files customized:${NC}"
echo "  - AGENTS.md"
echo "  - SOUL.md"
echo "  - IDENTITY.md"
echo "  - TOOLS.md"
echo "  - USER.md"
echo "  - README.md"
echo ""
