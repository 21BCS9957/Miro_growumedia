#!/usr/bin/env node

// Simple setup checker script
const fs = require('fs');
const path = require('path');

console.log('🔍 Checking whiteboard app setup...\n');

let hasErrors = false;

// Check .env file
const envPath = path.join(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  console.log('❌ .env file not found');
  hasErrors = true;
} else {
  console.log('✅ .env file exists');
  
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  // Check for Liveblocks keys
  if (!envContent.includes('NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY') || 
      envContent.includes('pk_dev_YOUR_KEY_HERE') ||
      envContent.includes('pk_dev_your_key_here')) {
    console.log('⚠️  Liveblocks public key not configured');
    console.log('   Get your key from https://liveblocks.io');
    hasErrors = true;
  } else {
    console.log('✅ Liveblocks public key configured');
  }
  
  if (!envContent.includes('LIVEBLOCKS_SECRET_KEY') ||
      envContent.includes('sk_dev_YOUR_KEY_HERE') ||
      envContent.includes('sk_dev_your_key_here')) {
    console.log('⚠️  Liveblocks secret key not configured');
    console.log('   Get your key from https://liveblocks.io');
    hasErrors = true;
  } else {
    console.log('✅ Liveblocks secret key configured');
  }
  
  if (!envContent.includes('DATABASE_URL')) {
    console.log('❌ DATABASE_URL not configured');
    hasErrors = true;
  } else {
    console.log('✅ DATABASE_URL configured');
  }
}

// Check node_modules
const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('❌ node_modules not found - run: npm install');
  hasErrors = true;
} else {
  console.log('✅ Dependencies installed');
}

// Check Prisma client
const prismaClientPath = path.join(__dirname, '..', 'node_modules', '@prisma', 'client');
if (!fs.existsSync(prismaClientPath)) {
  console.log('⚠️  Prisma client not generated - run: npm run db:generate');
  hasErrors = true;
} else {
  console.log('✅ Prisma client generated');
}

console.log('\n' + '='.repeat(50));

if (hasErrors) {
  console.log('\n⚠️  Setup incomplete. Please fix the issues above.\n');
  console.log('Quick setup steps:');
  console.log('1. Run: npm install');
  console.log('2. Update .env with your Liveblocks keys from https://liveblocks.io');
  console.log('3. Run: npm run db:dev (in a separate terminal)');
  console.log('4. Run: npm run db:migrate');
  console.log('5. Run: npm run dev\n');
  process.exit(1);
} else {
  console.log('\n✅ Setup looks good! You can run: npm run dev\n');
  console.log('Make sure to:');
  console.log('1. Start the database: npm run db:dev (in a separate terminal)');
  console.log('2. Run migrations if you haven\'t: npm run db:migrate');
  console.log('3. Start the dev server: npm run dev\n');
}
