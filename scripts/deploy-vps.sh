#!/usr/bin/env bash
# Optional manual trigger. Production also checks GitHub main once a minute.
set -euo pipefail
: "${VPS_HOST:?Set VPS_HOST to the SSH host for Optik Zulfa 2}"
ssh -o BatchMode=yes "$VPS_HOST" 'sudo -n systemctl start optik-zulfa2-deploy.service'
