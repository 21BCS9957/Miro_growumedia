# Deployment Guide

This guide covers deploying your collaborative whiteboard app to production.

## Recommended Platforms

### Option 1: Vercel (Easiest)

Vercel is the easiest option since Next.js is built by Vercel.

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to https://vercel.com
   - Click "Import Project"
   - Select your GitHub repository
   - Configure environment variables (see below)
   - Click "Deploy"

3. **Set Environment Variables in Vercel**
   - Go to Project Settings → Environment Variables
   - Add all variables from your `.env` file:
     - `DATABASE_URL` (use a production PostgreSQL database)
     - `NEXTAUTH_URL` (your production URL, e.g., https://your-app.vercel.app)
     - `NEXTAUTH_SECRET` (generate a new one with `openssl rand -base64 32`)
     - `NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY`
     - `LIVEBLOCKS_SECRET_KEY`

4. **Set Up Production Database**
   
   Options:
   - **Vercel Postgres**: Built-in, easy to use
   - **Supabase**: Free tier available
   - **Railway**: Simple PostgreSQL hosting
   - **Neon**: Serverless PostgreSQL

   After setting up, update `DATABASE_URL` in Vercel environment variables.

5. **Run Migrations**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Pull environment variables
   vercel env pull
   
   # Run migrations
   npm run db:migrate
   ```

### Option 2: Railway

Railway provides both hosting and database in one place.

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Add PostgreSQL**
   - Click "New" → "Database" → "PostgreSQL"
   - Railway will automatically set `DATABASE_URL`

4. **Set Environment Variables**
   - Go to your service → Variables
   - Add all environment variables from `.env`

5. **Deploy**
   - Railway will automatically deploy on every push to main

### Option 3: Self-Hosted (Docker)

For full control, deploy using Docker.

1. **Create Dockerfile** (already included if you want to add one)

2. **Build and Run**
   ```bash
   docker build -t whiteboard-app .
   docker run -p 3000:3000 --env-file .env whiteboard-app
   ```

3. **Use Docker Compose** for database + app
   ```yaml
   version: '3.8'
   services:
     db:
       image: postgres:15
       environment:
         POSTGRES_PASSWORD: yourpassword
         POSTGRES_DB: whiteboard
       volumes:
         - postgres_data:/var/lib/postgresql/data
     
     app:
       build: .
       ports:
         - "3000:3000"
       environment:
         DATABASE_URL: postgresql://postgres:yourpassword@db:5432/whiteboard
         NEXTAUTH_URL: http://localhost:3000
         NEXTAUTH_SECRET: your-secret
         NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY: pk_dev_...
         LIVEBLOCKS_SECRET_KEY: sk_dev_...
       depends_on:
         - db
   
   volumes:
     postgres_data:
   ```

## Production Checklist

Before deploying to production:

- [ ] Generate a strong `NEXTAUTH_SECRET`
- [ ] Use a production PostgreSQL database (not Prisma dev)
- [ ] Update `NEXTAUTH_URL` to your production domain
- [ ] Consider upgrading Liveblocks to a paid plan for higher limits
- [ ] Set up proper error monitoring (e.g., Sentry)
- [ ] Configure CORS if needed
- [ ] Set up SSL/HTTPS (usually automatic on Vercel/Railway)
- [ ] Test real-time collaboration in production
- [ ] Set up database backups
- [ ] Configure rate limiting for API routes
- [ ] Review and update security headers

## Database Providers

### Vercel Postgres
- **Pros**: Integrated with Vercel, easy setup
- **Cons**: Paid only
- **Setup**: https://vercel.com/docs/storage/vercel-postgres

### Supabase
- **Pros**: Free tier, good dashboard
- **Cons**: Requires separate account
- **Setup**: https://supabase.com/docs/guides/database

### Railway
- **Pros**: Simple, includes hosting
- **Cons**: Free tier limited
- **Setup**: Built-in when you create a project

### Neon
- **Pros**: Serverless, free tier
- **Cons**: Newer service
- **Setup**: https://neon.tech/docs/get-started-with-neon

## Environment Variables Reference

```env
# Database (REQUIRED)
DATABASE_URL="postgresql://user:pass@host:5432/dbname"

# NextAuth (REQUIRED)
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# Liveblocks (REQUIRED for real-time features)
NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY="pk_prod_..."
LIVEBLOCKS_SECRET_KEY="sk_prod_..."

# Email (OPTIONAL - for email auth)
EMAIL_SERVER_HOST="smtp.example.com"
EMAIL_SERVER_PORT="587"
EMAIL_SERVER_USER="your-email@example.com"
EMAIL_SERVER_PASSWORD="your-password"
EMAIL_FROM="noreply@your-domain.com"
```

## Post-Deployment

After deploying:

1. **Test the app**
   - Create a board
   - Test drawing and editing
   - Test real-time collaboration with multiple browsers

2. **Monitor performance**
   - Check Vercel/Railway analytics
   - Monitor database connections
   - Watch for errors in logs

3. **Set up monitoring**
   - Add error tracking (Sentry, LogRocket)
   - Set up uptime monitoring
   - Configure alerts for errors

## Scaling Considerations

As your app grows:

- **Database**: Consider connection pooling (PgBouncer)
- **Liveblocks**: Upgrade plan for more concurrent users
- **Caching**: Add Redis for session storage
- **CDN**: Use Vercel's built-in CDN or Cloudflare
- **Rate Limiting**: Implement API rate limiting
- **Load Balancing**: Use multiple instances if needed

## Troubleshooting

### "Database connection failed"
- Check `DATABASE_URL` is correct
- Verify database is accessible from your hosting platform
- Check firewall rules

### "Liveblocks connection failed"
- Verify API keys are for production (pk_prod_, sk_prod_)
- Check CORS settings in Liveblocks dashboard
- Ensure keys are set in environment variables

### "NextAuth error"
- Verify `NEXTAUTH_URL` matches your domain
- Check `NEXTAUTH_SECRET` is set
- Ensure database tables are created (run migrations)

## Support

For issues specific to:
- **Next.js**: https://nextjs.org/docs
- **Vercel**: https://vercel.com/docs
- **Liveblocks**: https://liveblocks.io/docs
- **Prisma**: https://www.prisma.io/docs
