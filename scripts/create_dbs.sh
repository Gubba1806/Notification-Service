#!/bin/bash
set -e

echo "Creating Microservices Databases..."

# Function to safely create database
create_db_if_missing() {
    DB_NAME=$1
    # Check existence
    exists=$(sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'")
    if [ "$exists" = "1" ]; then
        echo "Database $DB_NAME already exists."
    else
        echo "Creating database $DB_NAME..."
        sudo -u postgres psql -c "CREATE DATABASE $DB_NAME;"
    fi
    
    # Grant privileges
    echo "Granting privileges on $DB_NAME to admin..."
    
    # Grant CONNECT/CREATE on DB
    sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO admin;"
    
    # Grant usage on schema public (Connect to specific DB to do this)
    sudo -u postgres psql -d "$DB_NAME" -c "GRANT ALL ON SCHEMA public TO admin;"
}

create_db_if_missing "preferences_db"
create_db_if_missing "scheduler_db"
create_db_if_missing "orders_db"

echo "Databases created successfully."
