/**
 * Firebase Admin SDK Configuration
 * Used for server-side Firebase operations (Auth verification, Firestore admin operations, etc.)
 */

import admin from 'firebase-admin';

let firebaseAdmin: admin.app.App;

export function initializeFirebaseAdmin() {
  // Only initialize if not already initialized
  if (!admin.apps.length) {
    // Parse the private key (handle escaped newlines from .env)
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY
      ? process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n')
      : undefined;

    const credential = admin.credential.cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      privateKey: privateKey,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    });

    firebaseAdmin = admin.initializeApp({
      credential,
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });

    console.log('✅ Firebase Admin SDK initialized successfully');
  } else {
    firebaseAdmin = admin.app();
  }

  return firebaseAdmin;
}

// Initialize on import
try {
  initializeFirebaseAdmin();
} catch (error) {
  console.error('❌ Failed to initialize Firebase Admin SDK:', error);
  console.error('Make sure FIREBASE_ADMIN_* environment variables are set correctly');
}

// Export Firebase Admin services
export const adminAuth = admin.auth();
export const adminDb = admin.firestore();
export const adminStorage = admin.storage();

// Helper function to validate Firebase Admin configuration
export function validateFirebaseAdminConfig(): boolean {
  const requiredVars = [
    'FIREBASE_ADMIN_PROJECT_ID',
    'FIREBASE_ADMIN_PRIVATE_KEY',
    'FIREBASE_ADMIN_CLIENT_EMAIL',
    'FIREBASE_STORAGE_BUCKET',
  ];

  const missing = requiredVars.filter(varName => !process.env[varName]);

  if (missing.length > 0) {
    console.error('❌ Missing Firebase Admin configuration variables:', missing.join(', '));
    return false;
  }

  return true;
}

/**
 * Verify Firebase ID token and return user data
 */
export async function verifyIdToken(idToken: string) {
  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    throw new Error('Invalid authentication token');
  }
}

/**
 * Validate email domain restriction
 */
export function validateEmailDomain(email: string): boolean {
  const allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN || 'tigongolfcarts.com';
  const emailDomain = email.split('@')[1];
  return emailDomain === allowedDomain;
}

/**
 * Create custom claims for user roles
 */
export async function setUserRole(uid: string, role: 'admin' | 'representative' | 'user') {
  try {
    await adminAuth.setCustomUserClaims(uid, { role });
    console.log(`✅ Set role '${role}' for user ${uid}`);
    return true;
  } catch (error) {
    console.error('Error setting user role:', error);
    throw error;
  }
}

/**
 * Delete user account
 */
export async function deleteUserAccount(uid: string) {
  try {
    await adminAuth.deleteUser(uid);
    console.log(`✅ Deleted user account ${uid}`);
    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

export default firebaseAdmin;
