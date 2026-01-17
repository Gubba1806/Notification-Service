#!/bin/bash

# Exit on error
set -e

echo "Starting Development Environment Setup..."

# 1. Update and Install Java (Required for Kafka)
echo "-----------------------------------"
echo "Checking Java..."
if ! command -v java &> /dev/null; then
    echo "Java not found. Installing OpenJDK 17..."
    sudo apt-get update
    sudo apt-get install -y openjdk-17-jdk
else
    echo "Java is already installed."
fi

# 2. Install Redis
echo "-----------------------------------"
echo "Checking Redis..."
if ! command -v redis-server &> /dev/null; then
    echo "Redis not found. Installing Redis..."
    sudo apt-get install -y redis-server
else
    echo "Redis is already installed."
fi

# 3. Install Kafka
echo "-----------------------------------"
echo "Checking Kafka..."
KAFKA_DIR="$HOME/kafka"
if [ ! -d "$KAFKA_DIR" ]; then
    echo "Kafka not found. Installing Kafka..."
    # Download Kafka 3.9.0 (Scala 2.13) - Latest Stable version
    wget https://downloads.apache.org/kafka/3.9.0/kafka_2.13-3.9.0.tgz -O kafka.tgz
    
    # Extract
    mkdir -p "$KAFKA_DIR"
    tar -xzf kafka.tgz -C "$KAFKA_DIR" --strip-components=1
    
    # Configure advertised.listeners
    echo "Configuring Kafka advertised.listeners..."
    echo "advertised.listeners=PLAINTEXT://localhost:9092" >> "$KAFKA_DIR/config/server.properties"

    # Cleanup
    rm kafka.tgz
    echo "Kafka installed to $KAFKA_DIR"
else
    echo "Kafka is already installed in $KAFKA_DIR."
fi

echo "-----------------------------------"
echo "Setup Complete!"
echo ""
echo "To start Redis:"
echo "  sudo service redis-server start"
echo ""
echo "To start Kafka (needs 2 terminals):"
echo "  1. Start Zookeeper: $KAFKA_DIR/bin/zookeeper-server-start.sh $KAFKA_DIR/config/zookeeper.properties"
echo "  2. Start Kafka:     $KAFKA_DIR/bin/kafka-server-start.sh $KAFKA_DIR/config/server.properties"
