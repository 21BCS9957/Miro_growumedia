# Project Structure

This document explains the organization and architecture of the collaborative whiteboard app.

## Directory Structure

```
whiteboard-app/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── auth/
│   │   │   └── [...nextauth]/   # NextAuth authentication endpoints
│   │   │       └── route.ts
│   │   └── boards/              # Board management API
│   │       ├── route.ts         # GET (list), POST (create)
│   │       └── [id]/
│   │           └── route.ts     # GET, PATCH, DELETE individual board
│   ├── board/
│   │   └── [id]/                # Individual board page
│   │       └── page.tsx         # Whiteboard canvas view
│   ├── layout.tsx               # Root layout with metadata
│   ├── page.tsx                 # Dashboard (board list)
│   └── globals.css              # Global styles
│
├── components/                   # React Components
│   ├── BoardList.tsx            # Dashboard board grid with create button
│   ├── BoardCard.tsx            # Individual board card with delete
│   └── WhiteboardCanvas.tsx     # tldraw canvas with real-time sync
│
├── lib/                         # Utility libraries
│   ├── prisma.ts                # Prisma client singleton
│   ├── liveblocks.ts            # Liveblocks configuration & hooks
│   ├── auth.ts                  # NextAuth configuration
│   └── guest.ts                 # Guest user utilities
│
├── prisma/                      # Database
│   ├── schema.prisma            # Database schema definition
│   └── migrations/              # Database migrations (auto-generated)
│
├── types/                       # TypeScript type definitions
│   └── next-auth.d.ts           # NextAuth type extensions
│
├── scripts/                     # Utility scripts
│   └── check-setup.js           # Setup validation script
│
├── public/                      # Static assets
│
├── .env                         # Environment variables (not in git)
├── .env.example                 # Example environment variables
├── prisma.config.ts             # Prisma configuration
├── package.json                 # Dependencies and scripts
├── tsconfig.json                # TypeScript configuration
├── tailwind.config.ts           # Tailwind CSS configuration
├── next.config.ts               # Next.js configuration
│
└── Documentation/
    ├── README.md                # Main documentation
    ├── QUICKSTART.md            # 5-minute setup guide
    ├── SETUP.md                 # Detailed setup instructions
    ├── DEPLOYMENT.md            # Production deployment guide
    └── PROJECT_STRUCTURE.md     # This file
```

## Key Files Explained

### Application Entry Points

**`app/page.tsx`** - Dashboard
- Lists all boards for the current user
- "Create New Board" button
- Uses `BoardList` component

**`app/board/[id]/page.tsx`** - Whiteboard Page
- Loads board data from API
- Renders tldraw canvas
- Wraps in Liveblocks `RoomProvider` for real-time sync
- Editable board title
- Auto-saves changes

### API Routes

**`app/api/boards/route.ts`**
- `GET /api/boards` - List all boards for current user
- `POST /api/boards` - Create new board

**`app/api/boards/[id]/route.ts`**
- `GET /api/boards/:id` - Get board by ID
- `PATCH /api/boards/:id` - Update board (title or content)
- `DELETE /api/boards/:id` - Delete board

**`app/api/auth/[...nextauth]/route.ts`**
- NextAuth authentication endpoints
- Handles login, logout, session management

### Components

**`components/BoardList.tsx`**
- Fetches boards from API
- Displays grid of board cards
- Create new board button
- Loading states

**`components/BoardCard.tsx`**
- Individual board card UI
- Click to open board
- Delete button with confirmation
- Shows last updated time

**`components/WhiteboardCanvas.tsx`**
- Wraps tldraw editor
- Implements auto-save (debounced 2 seconds)
- Broadcasts changes via Liveblocks
- Shows other users' cursors
- Displays save status

### Libraries

**`lib/prisma.ts`**
- Singleton Prisma client
- Prevents multiple instances in development
- Configured for Prisma 7

**`lib/liveblocks.ts`**
- Liveblocks client configuration
- Exports typed hooks:
  - `RoomProvider` - Wraps components needing real-time
  - `useMyPresence` - Current user's presence (cursor)
  - `useOthers` - Other users in the room
  - `useRoom` - Room instance for broadcasting

**`lib/auth.ts`**
- NextAuth configuration
- Prisma adapter for database sessions
- Email provider (can be extended)
- Session callbacks

**`lib/guest.ts`**
- Guest user creation
- Cookie-based guest sessions
- Guest ID utilities

### Database

**`prisma/schema.prisma`**
- **User**: Authenticated and guest users
- **Board**: Board metadata and content (JSON)
- **Account/Session**: NextAuth tables
- **VerificationToken**: Email verification

## Data Flow

### Creating a Board

1. User clicks "Create New Board" in `BoardList`
2. `POST /api/boards` creates board in database
3. API returns board ID
4. User redirected to `/board/[id]`
5. Board page loads and initializes tldraw

### Real-time Collaboration

1. User opens board → joins Liveblocks room
2. User draws shape → tldraw updates
3. Canvas component detects change
4. Change broadcast via Liveblocks
5. Other users receive update
6. Their canvases update automatically
7. After 2 seconds of inactivity, save to database

### Saving Changes

1. User modifies canvas
2. `WhiteboardCanvas` detects change
3. Debounce timer starts (2 seconds)
4. If no more changes, timer fires
5. `PATCH /api/boards/:id` saves to database
6. Save status updates to "All changes saved"

## Authentication Flow

### Guest Mode (Default)

1. User visits app without logging in
2. First board creation triggers guest user creation
3. Guest ID stored in HTTP-only cookie
4. Guest can create and edit their own boards
5. Guest session persists for 1 year

### Authenticated Mode (Optional)

1. User clicks sign in
2. NextAuth handles authentication
3. Session stored in database
4. User can access boards across devices

## Technology Choices

### Why Next.js App Router?
- Server components for better performance
- Built-in API routes
- File-based routing
- Great TypeScript support

### Why tldraw?
- Professional whiteboard library
- Built-in tools (shapes, text, arrows)
- Excellent performance
- Extensible architecture

### Why Liveblocks?
- Purpose-built for real-time collaboration
- Simple API
- Handles presence (cursors)
- Conflict resolution built-in

### Why Prisma?
- Type-safe database queries
- Easy migrations
- Great developer experience
- Works with any PostgreSQL database

### Why PostgreSQL?
- Reliable and mature
- JSON support for board content
- Good performance
- Many hosting options

## Performance Considerations

### Debounced Saves
- Changes saved after 2 seconds of inactivity
- Reduces database writes
- Improves performance

### Singleton Prisma Client
- Prevents connection pool exhaustion
- Important in development with hot reload

### Real-time Optimization
- Only cursor positions broadcast frequently
- Canvas changes broadcast on user action
- Liveblocks handles throttling

## Security

### Guest Users
- Can only access their own boards
- Board ownership checked on every API call
- Guest ID in HTTP-only cookie (not accessible to JS)

### API Routes
- All routes check user authentication
- Board ownership verified before modifications
- NextAuth handles session security

### Database
- Prisma prevents SQL injection
- Parameterized queries
- Type-safe operations

## Extending the App

### Adding New Tools
Edit `components/WhiteboardCanvas.tsx` to customize tldraw tools

### Adding Board Sharing
1. Add `sharedWith` field to Board model
2. Create sharing API endpoint
3. Update board access checks
4. Add sharing UI

### Adding Shape Styling
1. Extend tldraw shape definitions
2. Add color picker UI
3. Store style preferences

### Adding Export
1. Use tldraw's export API
2. Create export endpoint
3. Add export button to UI

## Common Tasks

### Adding a New API Route
1. Create file in `app/api/[route]/route.ts`
2. Export GET, POST, etc. functions
3. Use `getServerSession` for auth
4. Return `NextResponse.json()`

### Adding a New Component
1. Create file in `components/[Name].tsx`
2. Use `"use client"` if it needs interactivity
3. Import and use in pages

### Modifying Database Schema
1. Edit `prisma/schema.prisma`
2. Run `npm run db:migrate`
3. Update TypeScript types if needed

### Adding Environment Variables
1. Add to `.env`
2. Add to `.env.example`
3. Document in README
4. Update Vercel/Railway settings for production
