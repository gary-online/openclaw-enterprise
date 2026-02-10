#!/bin/bash
# System Health Monitor for OpenClaw
# Runs via cron to check system status

LOG_FILE="/home/gary/.openclaw/workspace/logs/health-$(date +%Y%m%d).log"
echo "=== System Health Check - $(date) ===" >> "$LOG_FILE"

# Check OpenClaw service
echo "--- OpenClaw Service Status ---" >> "$LOG_FILE"
systemctl --user is-active openclaw-gateway >> "$LOG_FILE" 2>&1

# Check disk space
echo "--- Disk Usage ---" >> "$LOG_FILE"
df -h /home/gary/.openclaw >> "$LOG_FILE"

# Check memory usage
echo "--- Memory Usage ---" >> "$LOG_FILE"
free -h >> "$LOG_FILE"

# Check load average
echo "--- Load Average ---" >> "$LOG_FILE"
uptime >> "$LOG_FILE"

# Check port 18789
echo "--- OpenClaw Port ---" >> "$LOG_FILE"
ss -tlnp | grep :18789 >> "$LOG_FILE"

# Check recent errors in OpenClaw logs
echo "--- Recent Errors ---" >> "$LOG_FILE"
journalctl --user -u openclaw-gateway --since "1 hour ago" --priority=err >> "$LOG_FILE" 2>&1

echo "=== End Health Check ===" >> "$LOG_FILE"
echo "" >> "$LOG_FILE"