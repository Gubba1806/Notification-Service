#!/bin/bash

# Exit on error
set -e

echo "Starting PostgreSQL Setup..."

# 1. Install PostgreSQL
echo "-----------------------------------"
echo "Checking PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo "PostgreSQL not found. Installing..."
    sudo apt-get update
    sudo apt-get install -y postgresql postgresql-contrib
else
    echo "PostgreSQL is already installed."
fi

# 2. Start Service
echo "-----------------------------------"
echo "Starting PostgreSQL Service..."
sudo service postgresql start

# 3. Configure Database and User
echo "-----------------------------------"
echo "Configuring Database..."

# Log in as postgres user and run commands
sudo -u postgres psql <<EOF
-- Create user if not exists
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'admin') THEN
    CREATE ROLE admin WITH LOGIN PASSWORD 'password';
    ALTER ROLE admin CREATEDB;
    RAISE NOTICE 'User admin created';
  ELSE
    RAISE NOTICE 'User admin already exists';
  END IF;
END
\$\$;

-- Create database if not exists
SELECT 'CREATE DATABASE notification_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'notification_db')\gexec

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE notification_db TO admin;
EOF

echo "-----------------------------------"
echo "PostgreSQL Setup Complete!"
echo "Connection URL: postgres://admin:password@localhost:5432/notification_db"
