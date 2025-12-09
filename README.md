# Collaborative Whiteboard App 🎨

A Miro-style collaborative whiteboard web application built with modern web technologies.

> **Quick Start**: See [QUICKSTART.md](./QUICKSTART.md) for a 5-minute setup guide!  
> **All Documentation**: See [DOCS_INDEX.md](./DOCS_INDEX.md) for complete documentation index

## Features

### Core Functionality
- **Board Management**: Create, view, and delete boards from a dashboard
- **Whiteboard Canvas**: Full-featured drawing canvas powered by tldraw
  - Multiple tools: Select, Rectangle, Ellipse, Arrow, Text, and Pen
  - Drag and drop shapes
  - Resize shapes with handles
  - Delete shapes with Delete key or button
  - Pan canvas by dragging background
  - Zoom with mouse wheel/touchpad
- **Real-time Collaboration**: 
  - See other users' cursors in real-time
  - Live synchronization of all shape edits
  - Powered by Liveblocks
- **Persistent Storage**: All boards and content saved to PostgreSQL database
- **Guest Mode**: Use the app without authentication (guest sessions with cookies)
- **Editable Board Titles**: Click to edit board names inline

## Tech Stack

- **Frontend**: Next.js 15 (App Router) with TypeScript
- **Canvas Library**: tldraw - Professional whiteboard/canvas library
- **Real-time**: Liveblocks - Real-time collaboration infrastructure
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js (with guest mode fallback)
- **Styling**: Tailwind CSS

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # NextAuth API routes
│   │   └── boards/                # Board CRUD API routes
│   ├── board/[id]/                # Individual board page
│   ├── page.tsx                   # Dashboard (board list)
│   └── layout.tsx                 # Root layout
├── components/
│   ├── BoardList.tsx              # Dashboard board grid
│   ├── BoardCard.tsx              # Individual board card
│   └── WhiteboardCanvas.tsx       # tldraw canvas with real-time sync
├── lib/
│   ├── prisma.ts                  # Prisma client singleton
│   ├── liveblocks.ts              # Liveblocks configuration
│   ├── auth.ts                    # NextAuth configuration
│   └── guest.ts                   # Guest user utilities
├── prisma/
│   └── schema.prisma              # Database schema
└── types/
    └── next-auth.d.ts             # NextAuth type extensions
```

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database (or use Prisma's local dev database)
- Liveblocks account (free tier available at https://liveblocks.io)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Required environment variables:

```env
# Database - Use Prisma local dev or your own PostgreSQL
DATABASE_URL="postgresql://user:password@localhost:5432/whiteboard_db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# Liveblocks (get from https://liveblocks.io dashboard)
NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY="pk_dev_..."
LIVEBLOCKS_SECRET_KEY="sk_dev_..."
```

**Getting Liveblocks Keys:**
1. Sign up at https://liveblocks.io
2. Create a new project
3. Copy the public and secret keys from the dashboard

**Generate NextAuth Secret:**
```bash
openssl rand -base64 32
```

### 3. Set Up Database

Option A: Use Prisma's local PostgreSQL (easiest):
```bash
npx prisma dev
```

Option B: Use your own PostgreSQL:
```bash
# Update DATABASE_URL in .env, then:
npx prisma migrate dev --name init
```

This will:
- Create the database tables
- Generate the Prisma client

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Test Real-time Collaboration

1. Open the same board URL in multiple browser windows/tabs
2. Draw shapes in one window and see them appear in others
3. Move your cursor to see it displayed to other users

## Usage

### Creating a Board
1. Click "Create New Board" on the dashboard
2. You'll be redirected to the new board's canvas

### Using the Whiteboard
- **Select Tool**: Click and drag to select shapes
- **Drawing Tools**: Click a tool (Rectangle, Ellipse, etc.) then click-drag on canvas
- **Text**: Click Text tool, then click on canvas to add text
- **Arrow**: Click Arrow tool, drag from one point to another
- **Move**: Select a shape and drag it
- **Resize**: Select a shape and drag the corner handles
- **Delete**: Select a shape and press Delete key
- **Pan**: Drag the canvas background
- **Zoom**: Use mouse wheel or trackpad pinch

### Editing Board Title
- Click on the board title in the top bar
- Type new name and press Enter or click outside

### Deleting a Board
- Click the trash icon on a board card in the dashboard
- Confirm deletion

## Limitations vs. Real Miro

This is a basic MVP implementation. Compared to Miro, it lacks:
- Advanced shape styling (colors, borders, fills)
- Image uploads
- Sticky notes and templates
- Comments and reactions
- Video chat integration
- Advanced permissions and sharing
- Infinite canvas optimization for very large boards
- Undo/redo history
- Export functionality
- Mobile app

## Development Notes

### Database Schema
- **User**: Supports both authenticated and guest users
- **Board**: Stores board metadata and content as JSON
- **Session/Account**: NextAuth tables for authentication

### Real-time Architecture
- Liveblocks provides the real-time infrastructure
- Each board has its own "room" for isolated collaboration
- Cursor positions and canvas updates are broadcast via Liveblocks
- Changes are debounced (2 seconds) before saving to database

### Guest Mode
- Users can use the app without signing in
- Guest ID stored in HTTP-only cookie
- Guest users have full board functionality
- Guest sessions persist for 1 year

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Try `npx prisma dev` for local database

### Liveblocks Not Working
- Verify API keys in .env
- Check browser console for errors
- Ensure NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY has the `pk_` prefix

### Canvas Not Loading
- Check browser console for errors
- Ensure tldraw CSS is imported
- Try clearing browser cache

## Project Status

✅ **COMPLETE** - All MVP features implemented and documented

See [PROJECT_COMPLETION.md](./PROJECT_COMPLETION.md) for detailed completion report.

## Quick Links

- 🚀 [Quick Start Guide](./QUICKSTART.md) - Get running in 5 minutes
- 📚 [All Documentation](./DOCS_INDEX.md) - Complete documentation index
- 🎯 [Features List](./FEATURES.md) - What's implemented and what's planned
- 🏗️ [Project Structure](./PROJECT_STRUCTURE.md) - Code architecture
- 🚢 [Deployment Guide](./DEPLOYMENT.md) - Deploy to production
- 🔧 [Troubleshooting](./TROUBLESHOOTING.md) - Common issues and solutions

## License

MIT
