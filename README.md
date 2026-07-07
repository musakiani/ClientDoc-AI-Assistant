# ClientDoc AI Assistant

An AI-powered chatbot platform that reads, understands, and analyzes uploaded client requirement documents. Admins upload documents for different clients. Users chat with an AI that answers **only** from the uploaded documents for the selected client.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15+ App Router |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | Radix UI + custom shadcn-style |
| Database | MongoDB + Mongoose |
| Vector DB | Qdrant |
| AI | OpenAI GPT-4o |
| RAG | LangChain + @langchain/textsplitters |
| Agent Workflow | LangGraph (custom pipeline) |
| File Upload | Multer + react-dropzone |
| Auth | JWT (httpOnly cookie) |
| Containerization | Docker + docker-compose |

## Features

- **Public landing page** with hero, features, how-it-works, and use-cases sections
- **JWT authentication** with admin and user roles
- **Admin dashboard** with stats: clients, documents, users, chats
- **Client management** — create, edit, delete clients
- **Document upload** — PDF, DOCX, TXT with auto-processing pipeline
- **Document processing pipeline**: parse → chunk → embed → index in Qdrant
- **ChatGPT-style chat UI** with sidebar, client selector, markdown rendering, sources
- **RAG pipeline** using LangGraph: validate → understand → retrieve → grade → generate
- **Client-isolated search** — never mixes documents between clients
- **Chat history** with rename, delete, share, and download
- **Shared chat** — public read-only link for any chat
- **User management** — create, role change, enable/disable, delete
- **Docker support** — full docker-compose with MongoDB + Qdrant

## Project Structure

```
├── app/                        # Next.js App Router pages
│   ├── page.tsx                # Landing page
│   ├── login/                  # Login page
│   ├── register/               # Register page
│   ├── dashboard/              # User dashboard
│   ├── chat/                   # Chat page (ChatGPT-style)
│   ├── history/                # Chat history
│   ├── share/[shareId]/        # Public shared chat view
│   ├── admin/                  # Admin dashboard
│   ├── admin/clients/          # Client management
│   ├── admin/documents/        # Document management + upload
│   ├── admin/users/            # User management
│   └── api/                    # All API routes
├── components/
│   ├── layout/                 # DashboardLayout, Sidebar
│   └── ui/                     # Button, Card, Dialog, Select, etc.
├── lib/
│   ├── db.ts                   # MongoDB connection
│   ├── auth.ts                 # JWT helpers
│   ├── openai.ts               # OpenAI client + embeddings
│   ├── qdrant.ts               # Qdrant client + search
│   ├── langchain.ts            # LangChain embeddings + text splitter
│   ├── langgraph/              # RAG graph (state, nodes, graph)
│   └── document-processing/   # parse, chunk, embed, index
├── models/                     # Mongoose models
│   ├── User.ts
│   ├── Client.ts
│   ├── Document.ts
│   └── ChatSession.ts
├── types/index.ts              # Shared TypeScript types
├── scripts/seed.mjs            # Database seeder
├── uploads/                    # Uploaded files (gitignored)
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```env
MONGODB_URI=mongodb://localhost:27017/clientdoc-ai
OPENAI_API_KEY=sk-your-openai-api-key-here
OPENAI_MODEL=gpt-4o
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=
QDRANT_COLLECTION=client_documents
JWT_SECRET=your-super-secret-jwt-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
UPLOAD_DIR=uploads
```

## Setup — Run Locally

### Prerequisites
- Node.js 20+
- MongoDB running locally or MongoDB Atlas
- Qdrant running locally or Qdrant Cloud

### 1. Install dependencies

```bash
npm install --legacy-peer-deps
```

### 2. Configure environment

```bash
cp .env.example .env.local
# Edit .env.local with your values
```

### 3. Start MongoDB

```bash
# Using Docker (easiest)
docker run -d -p 27017:27017 --name mongo mongo:latest

# Or install MongoDB locally: https://www.mongodb.com/docs/manual/installation/
```

### 4. Start Qdrant

```bash
docker run -d -p 6333:6333 --name qdrant qdrant/qdrant:latest
```

### 5. Seed default users

```bash
npm run seed
```

### 6. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Default Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@123456 |
| User | user@example.com | User@123456 |

## Docker Setup

### Run everything with Docker Compose

```bash
# Copy and configure env
cp .env.example .env.local

# Build and start
docker-compose up --build

# Run seed (first time)
docker-compose exec app node scripts/seed.mjs
```

Services:
- **App**: http://localhost:3000
- **MongoDB**: localhost:27017
- **Qdrant**: http://localhost:6333

### Stop

```bash
docker-compose down
```

## How to Upload Documents

1. Sign in as **admin**
2. Go to **Clients** → create a client
3. Go to **Documents** → click **Upload Document**
4. Select the client, give a title, choose a PDF/DOCX/TXT file
5. Click **Upload & Process**
6. The system will automatically: parse → chunk → embed → index in Qdrant
7. Status changes to **Indexed** when complete

## How the RAG System Works

When a user asks a question:

1. **validateInput** — checks query and clientId are present
2. **understandQuery** — detects intent (requirement summary, dev plan, task list, risk analysis, etc.)
3. **retrieveContext** — embeds the query and searches Qdrant, **filtered by clientId** (never mixes clients)
4. **gradeContext** — filters chunks by relevance score (> 0.3)
5. **generateAnswer** — sends context + question to GPT-4o with a strict system prompt

If no context is found, the AI responds:
> *"I could not find this information in the uploaded client document."*

All messages are saved to MongoDB and linked to the chat session.

## API Routes

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET  /api/auth/me`

### Clients
- `GET  /api/clients` — list all (authenticated)
- `GET  /api/admin/clients` — admin list
- `POST /api/admin/clients` — create
- `GET  /api/admin/clients/[id]` — get with documents
- `PUT  /api/admin/clients/[id]` — update
- `DELETE /api/admin/clients/[id]` — delete

### Documents
- `GET  /api/admin/documents` — list (filter by clientId)
- `POST /api/admin/documents/upload` — upload + process
- `GET  /api/admin/documents/[id]` — get details
- `DELETE /api/admin/documents/[id]` — delete + remove from Qdrant
- `POST /api/admin/documents/[id]/reindex` — reprocess

### Chat
- `POST /api/chat` — send message (runs RAG pipeline)
- `GET  /api/chats` — user's chat list
- `GET  /api/chats/[id]` — get chat with messages
- `PUT  /api/chats/[id]` — rename
- `DELETE /api/chats/[id]` — delete
- `POST /api/chats/[id]/share` — create share link
- `GET  /api/chats/[id]/download?format=txt` — download as text
- `GET  /api/share/[shareId]` — public shared chat

### Admin
- `GET  /api/admin/stats` — dashboard stats
- `GET  /api/admin/users` — user list
- `POST /api/admin/users` — create user
- `PUT  /api/admin/users/[id]` — update role/status
- `DELETE /api/admin/users/[id]` — delete

## Security

- Passwords hashed with bcrypt (12 rounds)
- JWT stored in httpOnly cookies (not accessible to JS)
- All dashboard routes protected by auth middleware
- Admin routes check `role === 'admin'`
- Users can only access their own chats
- File type and size validation on upload (max 50MB, PDF/DOCX/TXT only)
- Filename sanitization before saving
- OpenAI and Qdrant credentials never sent to the frontend
- Qdrant always filtered by `clientId` — no cross-client data leakage
