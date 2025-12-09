# Troubleshooting Guide

Common issues and their solutions.

## Setup Issues

### "Cannot find module '@prisma/client'"

**Problem**: Prisma client not generated

**Solution**:
```bash
npm run db:generate
```

### "Can't reach database server"

**Problem**: Database not running

**Solution**:
```bash
# Start Prisma local database in a separate terminal
npm run db:dev
```

Or if using your own PostgreSQL:
```bash
# Check if PostgreSQL is running
# macOS:
brew services list

# Linux:
sudo systemctl status postgresql

# Start if needed:
# macOS:
brew services start postgresql

# Linux:
sudo systemctl start postgresql
```

### "Migration failed"

**Problem**: Database schema out of sync

**Solution**:
```bash
# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Or create a new migration
npm run db:migrate
```

### "Port 3000 already in use"

**Problem**: Another app using port 3000

**Solution**:
```bash
# Find and kill the process
lsof -ti:3000 | xargs kill -9

# Or run on different port
npm run dev -- -p 3001
```

## Liveblocks Issues

### "Liveblocks connection failed"

**Problem**: Invalid or missing API keys

**Solution**:
1. Check `.env` file has both keys:
   ```env
   NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY="pk_dev_..."
   LIVEBLOCKS_SECRET_KEY="sk_dev_..."
   ```
2. Verify keys are correct (copy from https://liveblocks.io dashboard)
3. Restart dev server after changing `.env`
4. Check browser console for specific error

### "Real-time not working"

**Problem**: Liveblocks not connecting or broadcasting

**Checklist**:
- [ ] API keys are set in `.env`
- [ ] Dev server restarted after changing `.env`
- [ ] Browser console shows no errors
- [ ] Multiple windows/tabs open to same board URL
- [ ] Not using incognito mode (cookies needed)

**Debug**:
```javascript
// Add to WhiteboardCanvas.tsx to debug
console.log('Room:', room);
console.log('Others:', others);
console.log('My presence:', myPresence);
```

### "Cursors not showing"

**Problem**: Presence not broadcasting

**Solution**:
1. Check Liveblocks connection (see above)
2. Verify `RoomProvider` wraps the canvas component
3. Check browser console for errors
4. Try refreshing both windows

## Canvas Issues

### "Canvas not loading"

**Problem**: tldraw not initializing

**Checklist**:
- [ ] `@tldraw/tldraw` installed: `npm list @tldraw/tldraw`
- [ ] CSS imported in component: `import "@tldraw/tldraw/tldraw.css"`
- [ ] No console errors
- [ ] Browser supports required features (modern browser)

**Solution**:
```bash
# Reinstall tldraw
npm uninstall @tldraw/tldraw
npm install @tldraw/tldraw

# Clear Next.js cache
rm -rf .next
npm run dev
```

### "Canvas is blank"

**Problem**: Board content not loading

**Debug**:
1. Check browser console for errors
2. Verify board exists in database:
   ```bash
   npm run db:studio
   # Check Boards table
   ```
3. Check API response:
   ```bash
   curl http://localhost:3000/api/boards/YOUR_BOARD_ID
   ```

### "Changes not saving"

**Problem**: Auto-save not working

**Checklist**:
- [ ] "Saving..." indicator appears when drawing
- [ ] No console errors
- [ ] Database connection working
- [ ] Board ID is valid

**Debug**:
```javascript
// Add to WhiteboardCanvas.tsx
const debouncedSave = useCallback((content: any) => {
  console.log('Saving:', content); // Add this
  setSaveStatus("saving");
  // ... rest of function
}, [onSave]);
```

## Authentication Issues

### "Unauthorized" errors

**Problem**: Session not found

**Solution**:
1. For guest users, check cookies are enabled
2. Clear browser cookies and try again
3. Check `.env` has `NEXTAUTH_SECRET`
4. Restart dev server

### "Can't access board"

**Problem**: Board ownership mismatch

**Solution**:
1. Check you're using the same browser/session
2. Guest users: check cookie not expired
3. Verify board exists: `npm run db:studio`
4. Check board `ownerId` matches your user ID

## Build Issues

### "Type error" during build

**Problem**: TypeScript errors

**Solution**:
```bash
# Check for errors
npx tsc --noEmit

# Common fixes:
# 1. Update types
npm install --save-dev @types/node @types/react @types/react-dom

# 2. Clear cache
rm -rf .next node_modules
npm install
```

### "Module not found"

**Problem**: Missing dependency

**Solution**:
```bash
# Reinstall all dependencies
rm -rf node_modules package-lock.json
npm install

# Or install specific missing module
npm install <module-name>
```

## Runtime Errors

### "Hydration error"

**Problem**: Server/client mismatch

**Solution**:
1. Check for `"use client"` directive in interactive components
2. Avoid using browser-only APIs in server components
3. Clear `.next` folder: `rm -rf .next`

### "Too many re-renders"

**Problem**: Infinite render loop

**Common causes**:
- Missing dependencies in `useEffect`
- State updates in render
- Incorrect `useCallback` dependencies

**Solution**:
```javascript
// Add dependencies to useEffect
useEffect(() => {
  // code
}, [dependency1, dependency2]); // Don't forget these!
```

### "Memory leak warning"

**Problem**: Cleanup not happening

**Solution**:
```javascript
// Always cleanup in useEffect
useEffect(() => {
  const subscription = something.subscribe();
  
  return () => {
    subscription.unsubscribe(); // Cleanup!
  };
}, []);
```

## Database Issues

### "Unique constraint violation"

**Problem**: Duplicate data

**Solution**:
```bash
# Check data in Prisma Studio
npm run db:studio

# Delete duplicate records
# Or reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### "Foreign key constraint"

**Problem**: Referenced record doesn't exist

**Solution**:
1. Check related records exist
2. Use Prisma Studio to verify relationships
3. May need to reset database if corrupted

### "Connection pool exhausted"

**Problem**: Too many database connections

**Solution**:
1. Restart dev server (closes connections)
2. Check for connection leaks in code
3. Use Prisma client singleton (already implemented)

## Performance Issues

### "App is slow"

**Checklist**:
- [ ] Database running locally (not remote)
- [ ] Not too many boards (pagination needed)
- [ ] Browser not throttling (check DevTools)
- [ ] No console errors slowing down

**Solutions**:
1. Clear browser cache
2. Restart dev server
3. Check database performance: `npm run db:studio`
4. Monitor network tab in DevTools

### "Canvas is laggy"

**Problem**: Too many shapes or poor performance

**Solutions**:
1. Reduce number of shapes on canvas
2. Close other browser tabs
3. Check CPU usage
4. Try different browser (Chrome recommended)

## Browser Issues

### "Works in Chrome but not Safari"

**Problem**: Browser compatibility

**Solution**:
1. Check browser console for specific errors
2. Ensure browser is up to date
3. Some features may need polyfills
4. Test in latest version of Safari

### "Cookies not working"

**Problem**: Browser blocking cookies

**Solution**:
1. Check browser settings allow cookies
2. Not in incognito/private mode
3. No cookie-blocking extensions
4. Try different browser

## Development Issues

### "Hot reload not working"

**Problem**: Changes not reflecting

**Solution**:
```bash
# Restart dev server
# Press Ctrl+C, then:
npm run dev

# Or clear cache
rm -rf .next
npm run dev
```

### "ESLint errors"

**Problem**: Linting issues

**Solution**:
```bash
# Run linter
npm run lint

# Auto-fix issues
npm run lint -- --fix
```

## Production Issues

### "App works locally but not in production"

**Checklist**:
- [ ] Environment variables set in hosting platform
- [ ] Database accessible from production
- [ ] Migrations run on production database
- [ ] Build completed successfully
- [ ] No console errors in production

### "Database connection failed in production"

**Problem**: Can't connect to database

**Solution**:
1. Verify `DATABASE_URL` in production environment
2. Check database is accessible (firewall rules)
3. Verify connection string format
4. Check database is running

### "Liveblocks not working in production"

**Problem**: Using dev keys in production

**Solution**:
1. Get production keys from Liveblocks dashboard
2. Update environment variables:
   ```env
   NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY="pk_prod_..."
   LIVEBLOCKS_SECRET_KEY="sk_prod_..."
   ```
3. Redeploy application

## Getting More Help

### Check Setup
```bash
npm run check-setup
```

### View Logs
```bash
# Development
# Check terminal where dev server is running

# Production (Vercel)
# View logs in Vercel dashboard

# Production (Railway)
# View logs in Railway dashboard
```

### Debug Mode
Add to `.env.local`:
```env
NODE_ENV=development
DEBUG=*
```

### Common Commands
```bash
# Check Node version
node --version

# Check npm version
npm --version

# List installed packages
npm list --depth=0

# Check for outdated packages
npm outdated

# Update packages
npm update

# Clear npm cache
npm cache clean --force
```

### Still Stuck?

1. Check all documentation files (README.md, QUICKSTART.md, etc.)
2. Search for error message in browser
3. Check GitHub issues for similar problems
4. Review Liveblocks/tldraw/Prisma documentation
5. Check browser console for detailed errors
6. Try in a fresh browser profile
7. Create a minimal reproduction of the issue

### Useful Resources

- Next.js Docs: https://nextjs.org/docs
- Prisma Docs: https://www.prisma.io/docs
- Liveblocks Docs: https://liveblocks.io/docs
- tldraw Docs: https://tldraw.dev
- Stack Overflow: https://stackoverflow.com
