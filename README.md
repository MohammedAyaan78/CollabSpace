# Nexvia — Real-Time Collaborative Workspace

> **"One Workspace. Infinite Collaboration."**  
> *FS-02 Project #1: Real-Time Collaborative Workspace (Notion/Figma Style)*

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Yjs CRDT](https://img.shields.io/badge/Yjs-CRDT%20Realtime-blueviolet)](https://github.com/yjs/yjs)
[![TipTap](https://img.shields.io/badge/TipTap-Editor-brightgreen)](https://tiptap.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)

---

## 🌟 Overview

**Nexvia** is a production-grade collaborative productivity platform merging **Notion's flexible block canvas**, **Figma's multi-cursor awareness**, and **Linear's keyboard-first design**. 

Unlike naive collaboration apps that use REST polling or lose edits during concurrent typing, Nexvia is architected around **Yjs Conflict-Free Replicated Data Types (CRDTs)** over binary WebSockets with distributed Redis pub/sub synchronization and database state persistence.

---

## ⚡ Key Highlights & Architecture

```
                          ┌───────────────────────────┐
                          │   React 18 + TipTap       │
                          │   Yjs Client + Awareness  │
                          └─────────────┬─────────────┘
                                        │ WebSocket (Binary CRDT Sync)
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                       Nexvia Real-Time Server Layer                         │
├──────────────────────────────────────┬──────────────────────────────────────┤
│ Express REST API (Auth & Perms)      │ WebSocket Server (y-protocols)       │
│ - Zod Request Validation             │ - Awareness Protocol (Cursors)       │
│ - JWT & RBAC Middleware              │ - Synchronizer & Conflict Resolution  │
├──────────────────────────────────────┴──────────────────────────────────────┤
│ Document Manager & In-Memory Y.Doc Cache                                    │
│ - Debounced Auto-Persistence (Yjs State Updates)                             │
└──────────────────────┬───────────────────────────────┬──────────────────────┘
                       │                               │
                       ▼                               ▼
       ┌───────────────────────────────┐ ┌───────────────────────────────┐
       │     PostgreSQL / SQLite       │ │        Redis Pub/Sub          │
       │ (Prisma ORM Binary Snapshots) │ │  (Multi-Server Cluster Sync)  │
       └───────────────────────────────┘ └───────────────────────────────┘
```

1. **Conflict-Free Real-Time Editing (CRDT)**: Multiple users can type into the same sentence, modify headings, and alter tables simultaneously with sub-50ms latency and guaranteed mathematical convergence without lost edits.
2. **Figma-Style Live Presence**: Colored user cursor arrows, floating name badges, active collaborator avatar stacks, and live connection status indicators.
3. **Rich TipTap Block Editor**:
   - Headings (H1, H2, H3), Bold, Italic, Strikethrough, Code, Color highlight.
   - Bullet lists, Numbered lists, and Interactive Checklists (To-Do).
   - Blockquotes, Syntax-highlighted code blocks, Interactive tables, Dividers, Images.
   - **Slash Command Menu (`/`)**: Notion-style floating command palette with keyboard navigation.
   - **Floating Bubble Toolbar**: Instant formatting on highlighted text.
4. **Threaded Discussions & Comments**:
   - Inline text highlight comments.
   - Threaded replies, timestamps, and author avatars.
   - Resolve & Reopen status toggles.
   - Real-time discussion updates broadcasted across connected sessions.
5. **Version History & One-Click Restore**:
   - Snapshot timeline tracking authors and change summaries.
   - Content preview of previous revisions.
   - 1-Click Rollback/Restore with confirmation and celebratory confetti.
6. **Enterprise 3-Tier Permission Matrix**:
   - `VIEW`: Read-only canvas.
   - `COMMENT`: Read and participate in discussions.
   - `EDIT`: Full editing and document mutation.
   - Backend-enforced permissions on both REST API and WebSocket connection handshakes.
7. **Global Command Palette (`⌘K` / `Ctrl+K`)**:
   - Instant live search across all documents, workspaces, and notes.
8. **Dark Mode & Light Mode**:
   - Seamless design system with custom palette (Indigo/Violet `#6366F1`, deep Obsidian `#0C0D12`, soft off-white `#F8F9FC`).

---

## 👥 Demo Personas (1-Click Login Ready)

The database includes 4 pre-seeded demo users for testing real-time collaboration:

| User | Role | Color | Email | Password |
|---|---|---|---|---|
| **Alex Rivera** | Principal Product Architect (Owner) | `#6366F1` (Indigo) | `alex@nexvia.io` | `password123` |
| **Sarah Chen** | Lead Product Designer (Admin) | `#EC4899` (Pink) | `sarah@nexvia.io` | `password123` |
| **Marcus Vance** | Staff Systems Engineer (Member) | `#10B981` (Emerald) | `marcus@nexvia.io` | `password123` |
| **Elena Rostova** | VP of Product (Guest/Reviewer) | `#F59E0B` (Amber) | `elena@nexvia.io` | `password123` |

> 💡 **Instant Testing Tip**: Open `http://localhost:5173` in two browser windows (or one regular and one Incognito). Click **Alex Rivera** in window 1 and **Sarah Chen** in window 2. Navigate to *"🚀 Product Vision & 2027 Roadmap"* to see each other's live cursors and concurrent edits in real time!

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 18+ (Node 22 LTS recommended)
- npm or pnpm

### 1. Install Dependencies
```bash
# In the repository root:
npm install --prefix server
npm install --prefix client
```

### 2. Initialize Database & Seed Content
```bash
# Push Prisma schema and seed demo users, workspaces, and documents:
npx --prefix server prisma db push --schema=server/prisma/schema.prisma
npx --prefix server tsx server/prisma/seed.ts
```

### 3. Run Backend & Frontend Concurrently
```bash
# Terminal 1: Backend Server (Port 4000)
npm run dev:server

# Terminal 2: Frontend Client (Port 5173)
npm run dev:client
```

Now open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🐳 Docker & Multi-Container Deployment

To run Nexvia with **PostgreSQL 16**, **Redis 7**, the **Node Backend**, and **Nginx Frontend**:

```bash
docker-compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API & WebSocket: `http://localhost:4000`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

---

## 🧪 Automated Testing

Run the integration and automated verification suite:

```bash
npm run test
```

This verifies:
1. User registration, bcrypt hashing, and password validation.
2. JWT token issuance and route middleware.
3. Nested workspace and document hierarchy operations.
4. Version history snapshot capture and 1-click restore.
5. Threaded comments, replies, and resolution workflows.
6. 3-tier permission enforcement.

---

## 📁 Repository Structure

```
CollabSpace/
├── client/                     # React 18 + TypeScript + Vite + Tailwind Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── editor/         # TipTap Editor, SlashMenu, BubbleToolbar
│   │   │   ├── presence/       # CursorCanvas (Figma Cursors), LiveCollaborators
│   │   │   ├── comments/       # CommentDrawer, Threaded Replies
│   │   │   ├── history/        # VersionHistoryModal, Snapshot Rollbacks
│   │   │   ├── share/          # ShareDialog, 3-Tier Permissions & Public Links
│   │   │   ├── search/         # CommandPalette (Cmd+K Global Search)
│   │   │   ├── notifications/  # NotificationPopover
│   │   │   └── layout/         # WorkspaceSidebar, SettingsModal
│   │   ├── pages/              # LandingPage, AuthPage, DashboardPage, DocumentPage
│   │   ├── store/              # Zustand Stores (Auth, Workspace, Realtime Collab)
│   │   └── services/           # Typed REST Client
│   ├── Dockerfile
│   └── nginx.conf
├── server/                     # Node.js + Express + TypeScript + Yjs Real-Time Backend
│   ├── src/
│   │   ├── controllers/        # Auth, Workspace, Document, Comment, Version, Search
│   │   ├── middleware/         # JWT Auth, Zod Validator, Permission Guard
│   │   ├── realtime/           # WebSocket Server, CollaborativeDoc Manager (Yjs)
│   │   ├── routes/             # Express API Endpoints
│   │   ├── prisma.ts           # Prisma ORM Singleton
│   │   └── redis.ts            # Redis Pub/Sub with resilient In-Memory fallback
│   ├── prisma/
│   │   ├── schema.prisma       # SQLite local zero-config schema
│   │   ├── schema.postgresql.prisma # PostgreSQL Docker production schema
│   │   └── seed.ts             # Rich Seed Script
│   ├── test/                   # Comprehensive Integration Test Suite
│   └── Dockerfile
├── docker-compose.yml          # Postgres + Redis + Backend + Frontend Orchestration
└── README.md
```

---

## 🛡️ Security & Quality Standards

- **Zero Client-Side Security Shortcuts**: Permission checks (`VIEW`, `COMMENT`, `EDIT`) are verified on every REST endpoint and during the WebSocket connection handshake. Unauthorized edit updates sent to the Yjs server are rejected.
- **Resilient Fallback Design**: If Redis is not running on the local host, Nexvia automatically switches to an in-memory event bus with zero crash or degraded experience, while scaling to multi-instance pub/sub clusters when deployed with Redis.
- **Persistent Binary CRDT Snapshots**: Yjs documents are encoded and auto-saved to SQLite/PostgreSQL so state survives server restarts.

---

© 2026 Nexvia Technologies. All rights reserved.

