# FixPay Admin Dashboard

A production-ready administrative interface for the FixPay platform, built with **React**, **Material UI**, and **TanStack Query**. This dashboard enables platform administrators to manage users, verify identities, oversee tasks, monitor financial transactions, and handle support tickets.

![Theme](https://img.shields.io/badge/Theme-Forest_Green_%26_Beige-385e48)
![Tech](https://img.shields.io/badge/Tech-React_19_+_MUI_v6-61DAFB)

## ✨ Features

- **📊 Dashboard Overview**: Real-time KPI tracking for users, tasks, and revenue with dynamic charts (Recharts).
- **🛡️ Identity Audit**: Secure verification workflow for AI-processed identity documents.
- **👥 User Management**: Advanced administration tools to suspend, promote, or manage user accounts.
- **🛠️ Task Oversight**: Monitor and manage all platform tasks, offers, and statuses.
- **💰 Financial Reports**: Comprehensive transaction history with platform fee tracking and refund management.
- **🎫 Support Tickets**: Integrated dispute resolution and customer support ticket system with chat log retrieval.
- **⚙️ System Settings**: Global configuration for platform fees, API keys, and maintenance modes.

## 🚀 Tech Stack

- **Core**: React 19 (Vite)
- **Styling**: Material UI (MUI) v6 + Emotion
- **State Management**: TanStack Query (React Query) v5
- **Forms**: React Hook Form
- **Charts**: Recharts
- **API**: Axios with interceptors for JWT handling
- **Routing**: React Router 7

## 🎨 Design System

The dashboard features a premium, custom-branded design:
- **Primary Color**: `#385e48` (Forest Green)
- **Background**: Soft beige aesthetic (`#F5F2ED`) for reduced eye strain and a modern look.
- **Dark Mode**: Fully supported with a high-contrast obsidian palette.
- **Typography**: Inter / Outfit for a clean, professional feel.

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v18+)
- Backend API running on `http://localhost:2001`

### Installation
1. Clone the repository
2. Navigate to the frontend directory:
   ```bash
   cd Frontend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a `.env` file:
   ```env
   VITE_API_URL=http://localhost:2001/api
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```text
src/
├── api/           # Axios instance and service layer
├── components/    # Reusable UI components (KPI cards, loaders, etc.)
├── context/       # Auth and Theme providers
├── features/      # Feature-based modules (Users, Tasks, etc.)
├── layouts/       # Dashboard and Auth layouts
├── pages/         # Top-level pages (Login, Unauthorized)
└── theme/         # MUI theme configuration
```

## 🔐 Security

- **Role-Based Access Control (RBAC)**: Enforced via `ProtectedRoute` guards.
- **JWT Authentication**: Persistent sessions with automatic 401 redirection.
- **Secure PII Handling**: The dashboard acts as a secure gateway for administrative viewing of encrypted user data.

---
Developed by **Mohamed Hussein Tammaa**
