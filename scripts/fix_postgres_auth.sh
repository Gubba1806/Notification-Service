#!/bin/bash
set -e

echo "Fixing PostgreSQL Authentication..."

# 1. Reset Password explicitly
echo "Resetting 'admin' password to 'password'..."
sudo -u postgres psql -c "ALTER USER admin WITH PASSWORD 'password';"

# 2. Check and Fix pg_hba.conf (Allow password auth for localhost)
PG_VER=$(ls /etc/postgresql/ | head -n 1)
HBA_FILE="/etc/postgresql/$PG_VER/main/pg_hba.conf"

echo "Checking $HBA_FILE..."

# Backup
sudo cp "$HBA_FILE" "$HBA_FILE.bak"

# Ensure host connections use password/scram-sha-256
# We replace existing lines for local connections or add them
# This is a simple brute-force replacement to ensure it works for dev
# We want: host    all             all             127.0.0.1/32            scram-sha-256

# Check if we need to modify
if grep -q "host    all             all             127.0.0.1/32            scram-sha-256" "$HBA_FILE"; then
    echo "pg_hba.conf seems correct."
else
    echo "Updating pg_hba.conf to allow password auth..."
    # Append the rule to the top (actually appending to bottom is usually overriding if order matters, but for host usually first match wins. 
    # Standard file has local all postgres peer at top.
    # We will just append effectively or replace.
    
    # Let's just make sure 127.0.0.1 is set to scram-sha-256 or trust
    # Using sed to replace 'ident' or 'peer' or 'md5' with 'scram-sha-256' for 127.0.0.1
    sudo sed -i 's/host    all             all             127.0.0.1\/32            .*/host    all             all             127.0.0.1\/32            scram-sha-256/' "$HBA_FILE"
    sudo sed -i 's/host    all             all             ::1\/128                 .*/host    all             all             ::1\/128                 scram-sha-256/' "$HBA_FILE"
    echo "pg_hba.conf updated."
fi

# 3. Restart Service
echo "Restarting PostgreSQL..."
sudo service postgresql restart

echo "Done. Try connecting now."
