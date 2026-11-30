# ⚙️ CatastrophAI - Backend 

The robust backend server for **CatastrophAI**, built with **NestJS**, **Prisma ORM**, and **Socket.IO** to ensure secure, real-time public interest communication and data management.

---

## 💻 Tech Stack

* **Framework:** NestJS
* **Database & ORM:** PostgreSQL, Prisma
* **Real-time Communication:** Socket.IO
* **Authentication:** JWT, Passport Strategies

---

## 📁 Directory Structure

```text
├── prisma/                       # Prisma ORM schema and migrations
│   ├── migrations/               # Database migration history
│   ├── prisma.module.ts          # Prisma NestJS module
│   ├── prisma.service.ts         # Prisma client service
│   └── schema.prisma             # Database schema definition
│
src/
├── auth/                         # Authentication & JWT management
│   ├── decorators/               # Custom request decorators (e.g., current user extraction)
│   ├── dto/                      # Data Transfer Objects for sign-in, sign-up, and verification
│   ├── entities/                 # Authentication-related domain models
│   ├── guards/                   # Route protection guards (e.g., JWT authentication guard)
│   ├── strategies/               # Passport strategy implementations (JWT strategy)
│   ├── auth.controller.ts        # Authentication REST API endpoints
│   ├── auth.module.ts            # Authentication module configuration
│   └── auth.service.ts           # Core authentication and token generation logic
├── chats/                        # Real-time chat & WebSocket gateway
│   ├── dto/                      # Data Transfer Objects for rooms and messages
│   ├── entities/                 # Chat and message database entities
│   ├── chats.controller.ts       # REST endpoints for fetching chat history and rooms
│   ├── chats.gateway.ts          # Socket.IO WebSocket gateway for real-time messaging
│   ├── chats.module.ts           # Real-time chat module configuration
│   └── chats.service.ts          # Message persistence and chat room management logic
├── incidents/                    # AI incident reporting & tracking
│   ├── dto/                      # Data Transfer Objects for reporting AI incidents
│   ├── entities/                 # Incident tracking data models
│   ├── incidents.controller.ts   # REST endpoints for submitting and listing incidents
│   ├── incidents.module.ts       # Incidents module configuration
│   └── incidents.service.ts      # Incident data processing and tracking business logic
├── mail/                         # Email service integration
│   ├── mail.module.ts            # Mail service module configuration
│   └── mail.service.ts           # SMTP / email dispatching and verification code service
├── pact/                         # Global AI safety pacts & signatures
│   ├── dto/                      # Data Transfer Objects for safety pact signing
│   ├── entities/                 # Safety pact and signature entities
│   ├── pact.controller.ts        # REST endpoints for reviewing and signing safety pacts
│   ├── pact.module.ts            # Safety pact module configuration
│   └── pact.service.ts           # Pact management and signature tracking logic
├── posts/                        # Community forum posts & comments
│   ├── dto/                      # Data Transfer Objects for creating/updating posts and comments
│   ├── entities/                 # Forum post and comment data models
│   ├── posts.controller.ts       # REST endpoints for community forum threads
│   ├── posts.module.ts           # Community posts module configuration
│   └── posts.service.ts          # Forum posting, commenting, and retrieval business logic
├── reports/                      # User reporting system
│   ├── dto/                      # Data Transfer Objects for reporting users or content
│   ├── entities/                 # Report tracking data entities
│   ├── reports.controller.ts     # REST endpoints for submitting user moderation reports
│   ├── reports.module.ts         # Reports module configuration
│   └── reports.service.ts        # User lookup and report handling business logic
├── users/                        # User profile & account management
│   ├── dto/                      # Data Transfer Objects for user profile updates
│   ├── entities/                 # User profile data entities
│   ├── users.controller.ts       # REST endpoints for managing user accounts and profiles
│   ├── users.module.ts           # Users module configuration
│   └── users.service.ts          # User CRUD operations and account deletion logic
├── app.controller.ts         # Root health-check controller
├── app.module.ts             # Root application module
├── app.service.ts            # Root application service
├──  main.ts                   # Application entry point & CORS configuration
│
utils/                    # Shared helper utilities & providers
  ├── r2.provider.ts        # Cloudflare R2 storage upload helper
  ├── verifyAppleToken.ts   # Apple OAuth token verification
  └── verifyGoogleToken.ts  # Google OAuth token verification
```



