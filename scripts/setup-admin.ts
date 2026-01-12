/**
 * Setup Admin User Script
 * Run this script once to set up your first admin user
 *
 * Usage: npx tsx scripts/setup-admin.ts your-admin@tigongolfcarts.com
 */

import { adminAuth } from '../server/config/firebase-admin.js';
import { createUser } from '../server/services/firestore.js';

const email = process.argv[2];

if (!email) {
  console.error('❌ Please provide an email address');
  console.log('Usage: npx tsx scripts/setup-admin.ts your-admin@tigongolfcarts.com');
  process.exit(1);
}

// Validate email domain
if (!email.endsWith('@tigongolfcarts.com')) {
  console.error('❌ Email must be from @tigongolfcarts.com domain');
  process.exit(1);
}

async function setupAdmin() {
  try {
    console.log(`🔍 Looking up user: ${email}`);

    // Get user by email
    const firebaseUser = await adminAuth.getUserByEmail(email);
    console.log(`✅ Found Firebase user: ${firebaseUser.uid}`);

    // Set admin role via custom claims
    await adminAuth.setCustomUserClaims(firebaseUser.uid, { role: 'admin' });
    console.log(`✅ Set admin role for ${email}`);

    // Create or update user in Firestore
    try {
      await createUser({
        email: firebaseUser.email!,
        displayName: firebaseUser.displayName || email.split('@')[0],
        photoURL: firebaseUser.photoURL,
        role: 'admin',
        status: 'offline',
      });
      console.log(`✅ Created admin user in Firestore`);
    } catch (error: any) {
      if (error.message?.includes('already exists')) {
        console.log(`ℹ️  User already exists in Firestore`);
      } else {
        throw error;
      }
    }

    console.log('\n🎉 Admin setup complete!');
    console.log(`\n👤 Admin User: ${email}`);
    console.log(`🔑 UID: ${firebaseUser.uid}`);
    console.log(`\nYou can now log in to the dashboard with this account.`);

    process.exit(0);
  } catch (error: any) {
    if (error.code === 'auth/user-not-found') {
      console.error(`\n❌ User not found. Please register first at https://tigoniq.com/auth`);
      console.log(`\nSteps:`);
      console.log(`1. Go to https://tigoniq.com/auth`);
      console.log(`2. Click "Sign Up"`);
      console.log(`3. Register with ${email}`);
      console.log(`4. Run this script again`);
    } else {
      console.error('❌ Error setting up admin:', error.message);
    }
    process.exit(1);
  }
}

setupAdmin();
