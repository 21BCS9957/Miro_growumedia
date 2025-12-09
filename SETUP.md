# Quick Setup Guide

## Option 1: Using Prisma Local Database (Recommended for Testing)

1. **Install dependencies:**
```bash
npm install
```

2. **Start Prisma local database:**
```bash
npx prisma dev
```
This will start a local PostgreSQL instance and keep it running.

3. **In a new terminal, run migrations:**
```bash
npx prisma migrate dev --name init
```

4. **Get Liveblocks keys:**
   - Go to https://liveblocks.io and sign up
   - Create a new project
   - Copy your public key (starts with `pk_dev_`) and secret key (starts with `sk_dev_`)

5. **Update .env file:**
```env
# The DATABASE_URL should already be set by prisma dev
# Just add your Liveblocks keys:
NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY="pk_dev_YOUR_KEY_HERE"
LIVEBLOCKS_SECRET_KEY="sk_dev_YOUR_KEY_HERE"
```

6. **Start the dev server:**
```bash
npm run dev
```

7. **Open http://localhost:3000**

## Option 2: Using Your Own PostgreSQL Database

1. **Install dependencies:**
```bash
npm install
```

2. **Update .env with your database URL:**
```env
DATABASE_URL="postgresql://username:password@localhost:5432/whiteboard_db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-here"
NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY="pk_dev_YOUR_KEY_HERE"
LIVEBLOCKS_SECRET_KEY="sk_dev_YOUR_KEY_HERE"
```

3. **Run migrations:**
```bash
npx prisma migrate dev --name init
```

4. **Start the dev server:**
```bash
npm run dev
```

## Testing Real-time Collaboration

1. Create a board
2. Copy the board URL
3. Open it in multiple browser windows/tabs
4. Draw in one window and watch it appear in others!

## Troubleshooting

### "Can't reach database server"
- Make sure `npx prisma dev` is running in a separate terminal
- Or check your PostgreSQL server is running if using your own database

### "Liveblocks error"
- Verify your API keys are correct in .env
- Make sure the public key starts with `pk_dev_` or `pk_prod_`
- Make sure the secret key starts with `sk_dev_` or `sk_prod_`

### Canvas not loading
- Check browser console for errors
- Try clearing browser cache and reloading
