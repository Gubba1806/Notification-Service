# Notification Service

A scalable, reliable, and high-performance Notification Service built with Node.js, Kafka, Redis, and PostgreSQL.

## 🚀 Features
-   **Multi-Channel**: Email (SMTP), SMS (Twilio), Push (FCM).
-   **Event-Driven**: Powered by **Apache Kafka** for high throughput.
-   **Rate Limiting**: **Redis**-based protection against abuse.
-   **Scheduling**: Schedule notifications for future delivery.
-   **Test UI**: Built-in dashboard for easy testing.

## 📚 Documentation
-   **[document.md](./document.md)**: **Highly Recommended!** A deep-dive guide explaining the architecture, design choices, and integration patterns for learning purposes.

## 🛠️ Getting Started

### 1. Prerequisites (WSL Recommended)
Ensure you have **WSL (Ubuntu)** installed on Windows.

### 2. Startup Commands
Run these commands in separate **WSL terminals**:

#### Term 1: Redis
```bash
wsl redis-server
```

#### Term 2: Zookeeper (Kafka)
```bash
wsl ~/kafka/bin/zookeeper-server-start.sh ~/kafka/config/zookeeper.properties
```

#### Term 3: Kafka Broker
```bash
wsl ~/kafka/bin/kafka-server-start.sh ~/kafka/config/server.properties
```

#### Term 4: Postgres (If not running)
```bash
wsl sudo service postgresql start
```

### 3. Setup Project
1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Configure Environment**:
    Create `.env` (see `.env.example`) and set `POSTGRES_HOST=127.0.0.1` (Crucial for WSL).

3.  **Setup Databases**:
    Run our script to create `preferences_db`, `scheduler_db`, `orders_db`:
    ```bash
    wsl bash -c "sed -i 's/\r$//' scripts/create_dbs.sh && bash scripts/create_dbs.sh"
    ```

### 4. Run Application
```bash
npm run dev
```

### 5. Verify & Test
Open the **Premium Dashboard** at:
👉 **[http://localhost:3000/dashboard](http://localhost:3000/dashboard)**

From here you can:
*   ✅ **Monitor System Status**: Live health checks for Redis, Kafka, and Postgres.
*   🛒 **Place Mock Orders**: Simulate an e-commerce order which triggers the entire notification flow (API -> Kafka -> Consumer -> Provider).

## 🔗 API Usage
**Place Order (Mock)**:
```bash
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{ "userId": "u1", "channel": "sms", "to": "1234567890", "amount": 100, "item": "Book" }'
```

**Direct Send**:
```bash
curl -X POST http://localhost:3000/api/send \
  -H "Content-Type: application/json" \
  -d '{ "channel": "email", "to": "test@example.com", "subject": "Hi", "body": "Hello" }'
```
