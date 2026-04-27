# NextFlow - AI Workflow Builder (Krea.ai UI/UX Clone)

> A visual workflow builder for LLM-powered pipelines, inspired by Krea.ai.
> Built with Next.js 14, React Flow, Zustand, Tailwind CSS, Clerk Auth, Prisma + PostgreSQL.

---

## Features

### 6 Node Types
- **Text** - Simple text input, output connects to other nodes
- **Upload Image** - Image upload via Transloadit, preview shown in-node
- **Upload Video** - Video upload with player preview
- **Run LLM** - Google Gemini API call (multimodal: text + images), inline response display
- **Crop Image** - FFmpeg-based image cropping with percentage parameters
- **Extract Frame** - FFmpeg-based video frame extraction at timestamp

### Workflow Engine
- **DAG Execution** - Topological sort ensures correct execution order
- **Parallel Branches** - Independent branches run simultaneously (Promise.all)
- **Connection Validation** - Type-safe connections (text→text, image→image)
- **Cycle Detection** - Prevents circular dependencies in workflow graph

### UI/UX (Krea.ai Inspired)
- Dark theme with purple accent (#7c3aed)
- Collapsible left sidebar with node search
- Right sidebar with run history (color-coded status)
- Undo/Redo with keyboard shortcuts (Ctrl+Z, Ctrl+Y)
- MiniMap, zoom controls, dot grid background
- Export/Import workflows as JSON

### Pre-built Sample Workflow
**Product Marketing Kit Generator** — demonstrates all 6 node types:
- Branch A: Upload Image → Crop → LLM (product description)
- Branch B: Upload Video → Extract Frame
- Convergence: Both branches feed into final LLM for marketing copy

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Canvas | @xyflow/react (React Flow) |
| State | Zustand |
| Styling | Tailwind CSS |
| Auth | Clerk |
| Database | PostgreSQL (Neon) + Prisma ORM |
| Validation | Zod |
| LLM | Google Gemini API |
| Tasks | Trigger.dev v3 |
| File Upload | Transloadit |

---

## Getting Started

### 1. Clone & Install
```bash
git clone <repo-url>
cd GALAXY_AI
npm install
```

### 2. Environment Setup
Copy `.env.example` to `.env` and fill in your keys:
```bash
cp .env.example .env
```

Required variables:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` — from [clerk.com](https://clerk.com)
- `DATABASE_URL` — PostgreSQL connection string (Neon recommended)
- `GOOGLE_AI_API_KEY` — from [Google AI Studio](https://aistudio.google.com)
- `TRIGGER_SECRET_KEY` — from [trigger.dev](https://trigger.dev) (optional for dev)
- `NEXT_PUBLIC_TRANSLOADIT_AUTH_KEY` — from [transloadit.com](https://transloadit.com) (optional, falls back to base64)

### 3. Database Setup
```bash
npx prisma generate
npx prisma db push
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — sign in and start building workflows!

### 5. (Optional) Trigger.dev
```bash
npx trigger.dev@latest init
npm run trigger:dev
```

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── workflow/page.tsx           # Main workflow builder
│   ├── sign-in/                    # Clerk sign-in
│   ├── sign-up/                    # Clerk sign-up
│   └── api/
│       ├── workflows/route.ts      # CRUD API (Zod validated)
│       ├── workflow-runs/route.ts  # Run history API
│       ├── execute/route.ts        # DAG execution engine
│       ├── upload/route.ts         # File upload (Transloadit)
│       └── trigger/
│           ├── llm/route.ts        # Gemini API task
│           ├── crop/route.ts       # FFmpeg crop task
│           └── extract-frame/route.ts  # FFmpeg frame task
├── components/workflow/
│   ├── TopBar.tsx                  # Save, Run, Undo/Redo, Export/Import
│   ├── LeftSidebar.tsx             # 6 node type buttons + search
│   ├── WorkflowCanvas.tsx          # React Flow canvas
│   ├── RightSidebar.tsx            # Run history panel
│   └── nodes/
│       ├── TextNode.tsx
│       ├── UploadImageNode.tsx
│       ├── UploadVideoNode.tsx
│       ├── LLMNode.tsx
│       ├── CropImageNode.tsx
│       └── ExtractFrameNode.tsx
├── store/
│   └── workflowStore.ts           # Zustand store (nodes, edges, undo/redo)
├── lib/
│   ├── prisma.ts                   # Prisma singleton
│   ├── utils.ts                    # Utility functions
│   └── sampleWorkflow.ts          # Pre-built sample workflow
├── types/
│   └── workflow.ts                 # All TypeScript types + handle maps
├── trigger/
│   └── tasks.ts                    # Trigger.dev task definitions
└── middleware.ts                   # Clerk route protection
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Z` / `Cmd+Z` | Undo |
| `Ctrl+Y` / `Cmd+Y` | Redo |
| `Delete` / `Backspace` | Delete selected node |
| `Shift+Drag` | Multi-select nodes |

---

## Code Comments

All code files contain **Hinglish comments** (Hindi + English mix) for easy understanding.
Example: `// Ye node ka output dusre nodes ke inputs mein connect ho sakta hai`

---

## License

MIT
