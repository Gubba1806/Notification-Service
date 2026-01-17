# Credentials Setup Guide

This guide explains how to obtain the necessary credentials for your `.env` file to run the Notification Service.

## 1. Local Infrastructure (Required)

### PostgreSQL
1.  **Install**: Download and install [PostgreSQL](https://www.postgresql.org/download/).
2.  **Create User/DB**: 
    -   Open `pgAdmin` or command line `psql`.
    -   Run: `CREATE DATABASE notification_db;`
    -   Run: `CREATE USER admin WITH ENCRYPTED PASSWORD 'password';` (Or use your default `postgres` user).
    -   Grant privileges: `GRANT ALL PRIVILEGES ON DATABASE notification_db TO admin;`
3.  **Update .env**:
    ```env
    POSTGRES_USER=admin
    POSTGRES_PASSWORD=password
    POSTGRES_DB=notification_db
    ```

### Redis
1.  **Install**:
    -   **Windows**: Use Memurai (developer edition) or run Redis in WSL (Windows Subsystem for Linux).
    -   **WSL/Linux/Mac**: `sudo apt install redis` or `brew install redis`.
2.  **Verify**: Run `redis-cli ping`. It should return `PONG`.
3.  **Update .env**:
    ```env
    REDIS_URL=redis://localhost:6379
    ```

### Apache Kafka
1.  **Install**: Follow [Apache Kafka Quickstart](https://kafka.apache.org/quickstart).
    -   **Easier Option (Windows)**: Use a Docker container if you have Docker Desktop, or use Confluent Platform local version.
    -   **Manual**: Download binary, start Zookeeper, then start Kafka Server.
2.  **Update .env**:
    ```env
    KAFKA_BROKERS=localhost:9092
    ```

---

## 2. External Providers (For Real Notifications)

### Email (SMTP)
**Option A: Fake (recommended for dev)**
1.  Go to [Ethereal Email](https://ethereal.email/).
2.  Click "Create Account".
3.  Copy the **User** and **Password** into your `.env`.
    ```env
    SMTP_HOST=smtp.ethereal.email
    SMTP_PORT=587
    SMTP_USER=your_ethereal_user
    SMTP_PASS=your_ethereal_pass
    ```

**Option B: Real (Gmail)**
1.  Go to your Google Account -> Security.
2.  Enable **2-Step Verification**.
3.  Search for **App Passwords**.
4.  Create one named "Notification Service".
5.  Use your email and that 16-character password.
    ```env
    SMTP_HOST=smtp.gmail.com
    SMTP_PORT=587
    SMTP_USER=your_gmail@gmail.com
    SMTP_PASS=your_16_char_password
    ```

### SMS (Twilio)
1.  Sign up at [Twilio](https://www.twilio.com/).
2.  Get a **Free Trial Number**.
3.  On the Dashboard, find:
    -   **Account SID**
    -   **Auth Token**
4.  Update .env:
    ```env
    TWILIO_ACCOUNT_SID=AC...
    TWILIO_AUTH_TOKEN=...
    TWILIO_FROM_NUMBER=+1234567890
    ```

### Push (Firebase FCM)
1.  Go to [Firebase Console](https://console.firebase.google.com/).
2.  Create a project -> Project Settings -> **Service Accounts**.
3.  Click **Generate new private key**.
4.  Save the JSON file as `service-account.json` in your project root.
5.  Update .env:
    ```env
    FCM_SERVICE_ACCOUNT_PATH=./service-account.json
    ```
