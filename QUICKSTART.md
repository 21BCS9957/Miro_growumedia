# Quick Start Guide

Get your collaborative whiteboard running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- A Liveblocks account (free at https://liveblocks.io)

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Liveblocks (Required for Real-time Features)

1. Go to https://liveblocks.io and create a free account
2. Create a new project
3. Copy your API keys from the dashboard

### 3. Configure Environment

Update the `.env` file with your Liveblocks keys:

```env
# Liveblocks keys (REQUIRED - get from https://liveblocks.io)
NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY="pk_dev_YOUR_PUBLIC_KEY_HERE"
LIVEBLOCKS_SECRET_KEY="sk_dev_YOUR_SECRET_KEY_HERE"

# Database (already configured for local Prisma dev)
DATABASE_URL="prisma+postgres://localhost:51213/..."

# NextAuth (already configured for development)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="development-secret-change-in-production"
```

### 4. Start the Database

Open a terminal and run:

```bash
npm run db:dev
```

Keep this terminal running. This starts a local PostgreSQL database.

### 5. Run Database Migrations

Open a **new terminal** and run:

```bash
npm run db:migrate
```

When prompted for a migration name, press Enter to use the default.

### 6. Start the Development Server

In the same terminal (or a new one):

```bash
npm run dev
```

### 7. Open the App

Visit http://localhost:3000 in your browser!

## Testing Real-time Collaboration

1. Create a new board
2. Copy the board URL (e.g., `http://localhost:3000/board/abc123`)
3. Open the same URL in multiple browser windows or tabs
4. Draw in one window and watch it appear in the others!

## What You Can Do

- **Create boards**: Click "Create New Board" on the dashboard
- **Draw shapes**: Use the toolbar to select Rectangle, Ellipse, Arrow, or Text tools
- **Move shapes**: Click and drag shapes around
- **Resize shapes**: Select a shape and drag the corner handles
- **Delete shapes**: Select a shape and press the Delete key
- **Pan canvas**: Drag the background
- **Zoom**: Use mouse wheel or trackpad pinch
- **Edit board title**: Click the title at the top to rename
- **See collaborators**: Open the same board in multiple windows to see real-time updates

## Troubleshooting

### "Can't reach database server"

Make sure `npm run db:dev` is running in a separate terminal.

### "Liveblocks connection failed"

1. Check that your API keys are correct in `.env`
2. Make sure the public key starts with `pk_dev_` or `pk_prod_`
3. Make sure the secret key starts with `sk_dev_` or `sk_prod_`
4. Restart the dev server after changing `.env`

### Canvas not loading

1. Check the browser console for errors (F12)
2. Try clearing your browser cache
3. Make sure all dependencies installed correctly: `npm install`

### Port 3000 already in use

Stop other Next.js apps or run on a different port:

```bash
npm run dev -- -p 3001
```

## Next Steps

- Invite others to test real-time collaboration
- Customize the UI in `components/` and `app/`
- Add more features like shape colors, image uploads, etc.
- Deploy to production (see README.md for deployment guide)

## Useful Commands

```bash
# Start local database
npm run db:dev

# Run migrations
npm run db:migrate

# Generate Prisma client
npm run db:generate

# Open Prisma Studio (database GUI)
npm run db:studio

# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Need Help?

Check the full README.md for more detailed information and troubleshooting tips.
