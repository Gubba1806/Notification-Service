#!/bin/bash
KAFKA_DIR="$HOME/kafka"
CONFIG_FILE="$KAFKA_DIR/config/server.properties"

echo "Checking Kafka configuration..."

# Check if advertised.listeners is already set
if grep -q "advertised.listeners=PLAINTEXT://localhost:9092" "$CONFIG_FILE"; then
    echo "Configuration already correct."
else
    echo "Adding advertised.listeners to $CONFIG_FILE"
    echo "" >> "$CONFIG_FILE"
    echo "advertised.listeners=PLAINTEXT://localhost:9092" >> "$CONFIG_FILE"
    echo "Configuration updated."
fi

echo "Please restart your Kafka server (Ctrl+C and run the start command again) for changes to take effect."
