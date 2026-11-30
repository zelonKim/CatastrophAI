# 🌐 CatastrophAI - Frontend

The responsive and high-performance web frontend for **CatastrophAI**, built with **Next.js**, **React**, and **Tailwind CSS**. It provides an intuitive interface for AI safety pacts, incident reporting, forum posting, and live chat.

---

## 💻 Tech Stack

- **Framework:** Next.js
- **UI & Styling:** Tailwind CSS
- **State & Data Fetching:** Axios, React Query (`@tanstack/react-query`)
- **Language:** TypeScript

---

## 📁 Directory Structure

```text
├── api/                          # Backend API client integration modules
│   ├── auth/                     # Authentication API requests
│   ├── chats/                    # Live chat rooms & messaging API requests
│   ├── common/                   # Shared API utilities & base client
│   ├── forum/                    # Community forum posts & comments API requests
│   ├── incident/                 # AI incident reporting API requests
│   ├── pact/                     # Global safety pacts API requests
│   ├── report/                   # User and content reporting API requests
│   ├── user/                     # User profile & account API requests
│   ├── client.ts                 # Axios / Fetch client instance configuration
│   └── token.ts                  # Token management & storage helpers
├── app/                          # Next.js App Router pages and layouts
│   ├── agreement/                # Safety agreement & terms pages
│   ├── chats/                    # Real-time live chat rooms pages
│   ├── forum/                    # Community forum threads & detail pages
│   ├── incidents/                # AI incident reporting & tracking pages
│   ├── login/                    # User authentication (Login) page
│   ├── myprofile/                # User profile & account management page
│   ├── pacts/                    # Global AI safety pacts pages
│   ├── privacy/                  # Privacy policy page
│   ├── signup/                   # User registration (Signup) page
│   ├── terms/                    # Terms of service page
│   ├── favicon.ico               # Application favicon
│   ├── globals.css               # Global Tailwind CSS styles
│   ├── layout.tsx                # Root layout wrapper
│   ├── page.tsx                  # Home landing page
│   └── providers.tsx             # Context & global providers (React Query, etc.)
├── components/                   # Reusable UI components and modals
│   ├── DatePickerModal.tsx       # Date selection modal component
│   ├── EditChatRoomModal.tsx     # Chat room editing modal
│   ├── EditIncidentModal.tsx     # Incident report editing modal
│   ├── EditPostModal.tsx         # Forum post editing modal
│   ├── EditProfileModal.tsx      # User profile editing modal
│   ├── FooterNavbar.tsx          # Bottom navigation bar
│   ├── GoogleAuthButton.tsx      # Google OAuth login button component
│   ├── HeaderNavbar.tsx          # Top navigation bar component
│   ├── PrivacyPolicyModal.tsx    # Privacy policy popup modal
│   ├── ReportUserModal.tsx       # User/content reporting modal
│   └── TermsModal.tsx            # Terms of service modal
├── constants/                    # Application constants and static data
│   ├── COUNTRIES.ts              # Country list data
│   ├── INCIDENT_CATEGORIES.ts    # AI incident categories definition
│   └── INCIDENT_CATEGORIES_ALL.ts# Extended incident categories mapping
├── hooks/                        # Custom React hooks for data fetching and state
│   ├── auth/                     # Authentication state & actions hooks
│   ├── chats/                    # Live chat real-time state hooks
│   ├── forum/                    # Forum post interaction hooks
│   ├── incident/                 # Incident reporting hooks
│   ├── pact/                     # Safety pact signing hooks
│   ├── report/                   # Reporting action hooks
│   └── user/                     # User data hooks
├── public/                       # Static assets (images, icons, etc.)
├── types/                        # TypeScript type definitions and interfaces
│   ├── auth/                     # Auth-related type definitions
│   ├── chats/                    # Chat-related type definitions
│   ├── common/                   # Shared global types
│   ├── forum/                    # Forum type definitions
│   ├── incident/                 # Incident type definitions
│   ├── pact/                     # Safety pact type definitions
│   ├── report/                   # Report type definitions
│   └── user/                     # User type definitions
├── utils/                        # Frontend utility helper functions
    ├── calculatePercent.ts       # Percentage calculation utility
    ├── formatCountDownTime.ts    # Countdown timer formatter
    ├── formatDateTime.ts         # Date and time formatting helper
    └── formatTime.ts             # Time formatting helper
```
