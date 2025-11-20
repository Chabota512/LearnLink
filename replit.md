# Overview

Learnlink is an AI-powered educational platform that helps students connect academic concepts to real-world problems and applications. The platform uses a question-driven learning approach (What, How, Why, Where, Who, When) to break down concepts and generate practical implementations through simulations, code, and projects.

Core features include:
- **Knowledge Input System**: Students enter what they learned, and AI generates a comprehensive 5W+H breakdown
- **AI Companion Chat**: Contextual chat for clarifying concepts and exploring applications
- **Implementation Generation**: AI creates simulation code, pseudocode, and projects in domain-appropriate tools (MATLAB, Python, etc.)
- **Learning Analytics**: Tracks patterns, suggests opportunity projects, and identifies knowledge gaps
- **Trends Section**: Displays AI-generated and internet-sourced content showing latest developments in learned topics

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**Routing**: Wouter for client-side navigation with the following main routes:
- Dashboard (`/`) - Main learning hub
- AI Companion (`/ai-companion`) - Dedicated chat interface
- Knowledge Base (`/knowledge`) - Browse all learned concepts
- Insights (`/insights`) - Learning pattern analysis
- History (`/history`) - Timeline of learning journey
- Trends (`/trends`, `/trends/:id`) - Educational content discovery
- Settings (`/settings`) - User preferences

**UI Component System**: shadcn/ui (Radix UI primitives) with custom styling via Tailwind CSS
- Design follows ultra-minimalist principles with generous whitespace
- Avoids over-use of cards/containers for open, natural content flow
- Typography: Inter (UI/body), JetBrains Mono (code/technical content)
- Spacing system: Tailwind units of 2, 4, 6, 8 for consistent rhythm
- Fixed left sidebar (240px) with flex-based main content area

**State Management**: 
- TanStack Query (React Query) for server state and caching
- Local component state with React hooks for UI interactions
- No global state management library (Redux/Zustand) - relies on React Query's cache

**Key UI Patterns**:
- **Inline AI Prompts**: 3-second debounced prompts appear in greyed italic text to ask for clarity while typing
- **Collapsible Chat Interface**: Chat expands inline after 5W+H breakdown on dashboard, can collapse with chevron button
- **Rotating Headlines**: Trends section uses 5-second rotating headlines with CSS transitions
- **Typing Animations**: Custom hook for streaming AI responses character-by-character

## Backend Architecture

**Server Framework**: Express.js with TypeScript running on Node.js

**API Design**: RESTful JSON API with the following endpoint groups:
- `/api/concepts` - CRUD operations for learned concepts
- `/api/chat-sessions` - Manage chat conversations
- `/api/chat-sessions/:id/messages` - Chat message history
- `/api/ai/*` - AI service endpoints (5W+H generation, inline prompts, chat responses, tags)

**Development vs Production**:
- Development: Vite dev server with HMR, middleware mode for Express
- Production: Static build served from Express with esbuild-bundled server

**Error Handling**: Centralized error responses with HTTP status codes, JSON error messages thrown via custom `throwIfResNotOk` utility

**Session Management**: Uses `connect-pg-simple` for PostgreSQL-backed sessions (configured but session logic not fully implemented in codebase)

## Data Storage

**Database**: PostgreSQL via Neon serverless driver (`@neondatabase/serverless`)

**ORM**: Drizzle ORM with schema-first approach

**Schema Design**:

1. **Concepts Table** - Core knowledge entries
   - Stores 5W+H breakdown (what, why, how, where, who, when)
   - JSONB arrays for `where` (applications), `tags`
   - Optional `pseudocode` field for technical concepts
   - Boolean `isFavorite` flag
   - Timestamps for creation tracking

2. **Chat Sessions Table** - Conversation containers
   - `type` field distinguishes session context (concept clarification vs implementation support)
   - Foreign keys to `conceptId` or `projectId` for context
   - JSONB `tags` array (user-editable)
   - `isCollapsed` boolean for UI state
   - `lastMessageAt` timestamp for sorting

3. **Chat Messages Table** - Individual messages
   - Links to `sessionId`
   - `role` field: "user" or "assistant"
   - `content` text field
   - Timestamps for ordering

**Fallback Storage**: In-memory implementation (`MemStorage` class) for development/testing without database

**Migrations**: Managed via `drizzle-kit push` command

## AI Integration

**Provider**: Google Generative AI (Gemini) via `@google/genai` SDK

**AI Service Functions**:

1. **5W+H Generation** (`generate5WH`)
   - Analyzes user input to extract concept details
   - Returns structured JSON with title, category, problem statement, and 5W+H fields
   - Includes optional pseudocode for technical concepts

2. **Inline Prompt Generation** (`generateInlinePrompt`)
   - Context-aware follow-up questions for clarity
   - Tracks dismissed prompts to avoid repetition
   - Triggered after 3-second typing pause

3. **Chat Response Generation** (`generateChatResponse`)
   - Conversational AI for concept clarification
   - Context includes concept details and chat history
   - Streaming responses with typing animation

4. **Tag Generation** (`generateTags`)
   - Auto-generates relevant tags for chat sessions
   - Based on conversation content and related concepts

**Pattern Matching for Domain Detection**: Client-side logic (not fully implemented in backend) to identify appropriate simulation tools based on concept keywords (e.g., "spring", "damping" → MATLAB/Simulink)

**Token Budget Management**: Large context windows for comprehensive concept analysis (200k token budget noted in requirements)

## External Dependencies

**Third-Party Services**:
- **Google Gemini API** - AI text generation (requires `GEMINI_API_KEY` environment variable)
- **Neon Database** - Serverless PostgreSQL hosting (requires `DATABASE_URL`)

**Key NPM Packages**:
- **UI Framework**: React 18 with TypeScript
- **Build Tool**: Vite with React plugin
- **Backend**: Express.js, tsx for development execution
- **Database**: Drizzle ORM, @neondatabase/serverless, drizzle-zod for validation
- **AI**: @google/genai
- **UI Components**: Radix UI primitives (@radix-ui/*), shadcn/ui patterns
- **Styling**: Tailwind CSS with PostCSS
- **Data Fetching**: @tanstack/react-query
- **Form Validation**: zod, @hookform/resolvers
- **Date Handling**: date-fns
- **Routing**: wouter
- **Utilities**: clsx, class-variance-authority, nanoid

**Browser APIs Used**:
- **Web Speech API** - Voice input transcription (polyfilled for cross-browser support)
- Custom `SpeechRecognizer` wrapper class for continuous voice recognition

**Development Tools**:
- **Replit Integrations**: Vite plugins for dev banner, runtime error overlay, cartographer
- **Type Checking**: TypeScript with strict mode enabled
- **Code Quality**: ESM module system, path aliases for clean imports

**Planned Integrations** (not yet implemented):
- External content fetching for Trends section (blog posts, articles)
- Search API for learning resource recommendations (Google, YouTube, course platforms)
- Implementation code download/export functionality