# Notification Service - Deep Dive Documentation

This document is designed to guide you through the **Architecture**, **Implementation**, and **Usage** of the Notification Service. It is written with a learning focus to explain the *why* and *how* of distributed systems design.

---

## 1. Architecture Overview

### The "Why" behind the Design

We are building a **Notification System** that needs to:
1.  Handle millions of concurrent requests (Scalability).
2.  Never lose a notification (Reliability).
3.  Support multiple channels (Email, SMS, Push).
4.  Decouple the "Api Request" from the "Actual Sending" (Async Processing).

To achieve this, we used an **Event-Driven Architecture**.

### The Flow of Data
1.  **Client** sends a POST request to `/api/send`.
2.  **Notification Service** receives it, validates it, and checks **Redis** to see if the user is spamming (Rate Limiting).
3.  If valid, it does **not** send the email immediately. Instead, it drops a message (event) into **Kafka**.
    *   *Why?* Sending an email via SMTP takes time (1-2 seconds). If we do this in the API call, the user waits 2 seconds, and our server gets clogged.
    *   *Kafka Solution:* Pushing to Kafka takes milliseconds. The API returns "202 Accepted" instantly.
4.  **Kafka (Event Bus)** holds the message safely in a topic (e.g., `notification.email`).
5.  **Consumers (Workers)** run in the background. They constantly pull messages from Kafka.
6.  **EmailConsumer** picks up the message and *then* talks to the slow SMTP server. If it fails, it can retry later without affecting the user.

### Component Diagram
See `implementation_plan.md` for the visual Mermaid diagram.

---

## 2. Technology Stack Explained

| Tech | Role | Why we chose it? |
| :--- | :--- | :--- |
| **Node.js (TypeScript)** | Backend API & Workers | High performance for I/O operations; widely used in microservices. |
| **PostgreSQL** | Primary Database | Relational integrity for Users and Logs. JSONB allows flexible user preferences. |
| **Redis** | In-Memory Cache | Ultra-fast key-value store. Perfect for Rate Limiting counters (TTL). |
| **Apache Kafka** | Message Broker | Handles high throughput (millions of msgs/sec). Persistent logs allow replays. |
| **Docker** | Infrastructure | (Previously used) for containerization. We are now running locally for simplicity. |
| **TypeORM** | ORM | Provides strong typing for Database tables. Maps TypeScript classes to SQL tables. |

---

## 3. Service Breakdown

### 3.1. Notification Service (Ingestion)
*   **Location**: `src/modules/notification`
*   **Responsibility**: The "Front Door".
*   **Key Logic**:
    *   `rate-limiter.ts`: Uses Redis `INCR` to count requests from an IP. If > 10/min, blocks.
    *   `notification.service.ts`: Validates request -> Checks User Prefs (optional) -> Calls `kafkaService.send()`.

### 3.2. User Preference Service (Microservice Ready)
*   **Location**: `src/modules/preferences`
*   **Database**: `preferences_db` (Separated from main DB for scalability).
*   **Responsibility**: Managing User Data.
*   **Key Logic**:
    *   Uses a PostgreSQL table `user` with a `jsonb` column `preferences`.
    *   *Why JSONB?* It allows us to add new channels (e.g., "WhatsApp") without running a database migration to add columns.

### 3.3. Scheduler Service (Microservice Ready)
*   **Location**: `src/modules/scheduler`
*   **Database**: `scheduler_db` (Separated).
*   **Responsibility**: Time-travel.
*   **Key Logic**:
    *   Stores future notifications in `scheduled_notification` table.
    *   Runs a generic Javascript `setInterval` (Cron-like) every 60 seconds.

### 3.4. Channel Processors (Consumers)
*   **Location**: `src/modules/consumers`
*   **Responsibility**: The "Heavy Lifters".
*   **Key Logic**:
    *   **EmailConsumer**: Wraps `Nodemailer`. Connects to SMTP.
    *   **SmsConsumer**: Wraps `Twilio`. Connects to REST API.
    *   **PushConsumer**: Wraps `Firebase Admin`. Connects to Google Cloud.

---

## 4. Premium Dashboard & Mock Order Service
We built a custom UI (`public/dashboard.html`) to visually demonstrate the system.

### 4.1. System Status
Real-time health checks (`/api/status`) probe Redis, Kafka, and Postgres connections to ensure the distributed system is healthy.

### 4.2. Mock Order Service (The "Trigger")
To realistically test the system, we implemented a **Mock Order Service** (`src/modules/mock/order.controller.ts`).
*   **Database**: `orders_db`.
*   **Flow**:
    1.  User clicks "Place Order" on Dashboard.
    2.  Order created in `orders_db`.
    3.  **Crucially**: The Order Service does *not* send the email. It calls `NotificationService.send()`.
    4.  Notification Service pushes event to Kafka.
    5.  Consumer picks it up and sends the actual SMS/Email.

---

## 5. Integration Guide (External Apps)

### Request Pattern (Fire and Forget)
The Order Service makes a fire-and-forget call. It doesn't care *when* the email is sent, just that the request was received.

**HTTP Request:**
```http
POST http://notification-service:3000/api/send
Content-Type: application/json

{
  "channel": "email",
  "to": "customer@gmail.com",
  "subject": "Order Confirmed #123",
  "body": "Your items are on the way!",
  "metadata": {
    "orderId": "123",
    "value": 99.99
  }
}
```

**Response:**
```json
{
  "status": "queued",
  "topic": "notification.email"
}
```
*   Status Code: `202 Accepted` (Standard for async processing).

---

## 6. Implementation Step-by-Step

1.  **Setup**: Initialized a Node.js TypeScript project.
2.  **Infra Connectors**: Built wrappers (`src/infrastructure`) for Kafka/Redis.
3.  **Microservices Data**: Created separate DBs (`preferences_db`, etc.) to simulate service isolation.
4.  **Ingestion Logic**: Built the API endpoint to push to Kafka.
5.  **Consumption Logic**: Built isolated consumers (Email/SMS/Push) with distinct consumer groups.
6.  **Dashboard**: Built a Glassmorphism UI for monitoring and testing.

---

## 7. How to Run (WSL)

1.  **Start Services**: Redis, Zookeeper, Kafka, Postgres (see README for commands).
2.  **Start App**: `npm run dev`.
3.  **UI**: Open `http://localhost:3000/dashboard`.

Deployment & Real Push Ready! 🚀

1. Real Push Notifications
I have disabled the simulation. All push requests are now Real. To get a Real Device Token to test with:

Go to http://localhost:3000/push-receiver.html.
Paste your Firebase Client Config and VAPID Key (found in Firebase Console).
Click Get Token.
Copy that token into your Dashboard (http://localhost:3000/dashboard) to send a real message to your browser!