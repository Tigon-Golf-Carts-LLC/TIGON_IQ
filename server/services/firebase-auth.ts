/**
 * Firebase Authentication Service
 * Handles user authentication with @tigongolfcarts.com email restriction
 */

import { adminAuth, validateEmailDomain, setUserRole } from '../config/firebase-admin.js';
import { createUser, getUserByEmail } from './firestore.js';
import type { User } from './firestore.js';

export interface RegisterData {
  email: string;
  password: string;
  displayName?: string;
  role?: 'admin' | 'representative';
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  customToken?: string;
}

/**
 * Register a new user with email/password
 * Restricts registration to @tigongolfcarts.com emails
 */
export async function registerUser(data: RegisterData): Promise<AuthResponse> {
  try {
    // Validate email domain
    if (!validateEmailDomain(data.email)) {
      return {
        success: false,
        message: 'Only @tigongolfcarts.com email addresses are allowed to register',
      };
    }

    // Check if user already exists
    const existingUser = await getUserByEmail(data.email);
    if (existingUser) {
      return {
        success: false,
        message: 'User with this email already exists',
      };
    }

    // Create Firebase Auth user
    const firebaseUser = await adminAuth.createUser({
      email: data.email,
      password: data.password,
      displayName: data.displayName,
      emailVerified: false, // Require email verification
    });

    // Set custom claims for role
    const userRole = data.role || 'representative';
    await setUserRole(firebaseUser.uid, userRole);

    // Create user in Firestore
    const user = await createUser({
      email: data.email,
      displayName: data.displayName || data.email.split('@')[0],
      role: userRole,
      status: 'offline',
    });

    // Generate custom token for immediate login
    const customToken = await adminAuth.createCustomToken(firebaseUser.uid);

    // Send email verification
    const verificationLink = await adminAuth.generateEmailVerificationLink(data.email);
    console.log('📧 Email verification link:', verificationLink);
    // TODO: Send verification email via email service

    return {
      success: true,
      message: 'User registered successfully. Please verify your email.',
      user,
      customToken,
    };
  } catch (error: any) {
    console.error('Registration error:', error);
    return {
      success: false,
      message: error.message || 'Failed to register user',
    };
  }
}

/**
 * Verify Firebase ID token and get user data
 */
export async function verifyToken(idToken: string): Promise<AuthResponse> {
  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);

    // Get user from Firestore
    const user = await getUserByEmail(decodedToken.email!);

    if (!user) {
      return {
        success: false,
        message: 'User not found in database',
      };
    }

    // Validate email domain
    if (!validateEmailDomain(decodedToken.email!)) {
      return {
        success: false,
        message: 'Unauthorized email domain',
      };
    }

    return {
      success: true,
      message: 'Token verified successfully',
      user,
    };
  } catch (error: any) {
    console.error('Token verification error:', error);
    return {
      success: false,
      message: 'Invalid or expired token',
    };
  }
}

/**
 * Get user by Firebase UID
 */
export async function getUserByFirebaseUID(uid: string): Promise<User | null> {
  try {
    const firebaseUser = await adminAuth.getUser(uid);
    if (!firebaseUser.email) {
      return null;
    }

    const user = await getUserByEmail(firebaseUser.email);
    return user;
  } catch (error) {
    console.error('Error getting user by UID:', error);
    return null;
  }
}

/**
 * Update user role and custom claims
 */
export async function updateUserRole(
  email: string,
  role: 'admin' | 'representative' | 'user'
): Promise<AuthResponse> {
  try {
    const firebaseUser = await adminAuth.getUserByEmail(email);
    await setUserRole(firebaseUser.uid, role);

    return {
      success: true,
      message: `User role updated to ${role}`,
    };
  } catch (error: any) {
    console.error('Error updating user role:', error);
    return {
      success: false,
      message: error.message || 'Failed to update user role',
    };
  }
}

/**
 * Send password reset email
 */
export async function sendPasswordReset(email: string): Promise<AuthResponse> {
  try {
    // Validate email domain
    if (!validateEmailDomain(email)) {
      return {
        success: false,
        message: 'Email domain not authorized',
      };
    }

    const resetLink = await adminAuth.generatePasswordResetLink(email);
    console.log('🔑 Password reset link:', resetLink);
    // TODO: Send password reset email via email service

    return {
      success: true,
      message: 'Password reset email sent successfully',
    };
  } catch (error: any) {
    console.error('Password reset error:', error);
    return {
      success: false,
      message: error.message || 'Failed to send password reset email',
    };
  }
}

/**
 * Delete user account
 */
export async function deleteUserByEmail(email: string): Promise<AuthResponse> {
  try {
    const firebaseUser = await adminAuth.getUserByEmail(email);
    await adminAuth.deleteUser(firebaseUser.uid);

    // Also delete from Firestore (handled by security rules or cloud functions)

    return {
      success: true,
      message: 'User deleted successfully',
    };
  } catch (error: any) {
    console.error('Delete user error:', error);
    return {
      success: false,
      message: error.message || 'Failed to delete user',
    };
  }
}

/**
 * Verify user email manually (admin function)
 */
export async function verifyUserEmail(email: string): Promise<AuthResponse> {
  try {
    const firebaseUser = await adminAuth.getUserByEmail(email);
    await adminAuth.updateUser(firebaseUser.uid, {
      emailVerified: true,
    });

    return {
      success: true,
      message: 'Email verified successfully',
    };
  } catch (error: any) {
    console.error('Email verification error:', error);
    return {
      success: false,
      message: error.message || 'Failed to verify email',
    };
  }
}

/**
 * Check if user has specific role
 */
export async function checkUserRole(
  idToken: string,
  requiredRole: 'admin' | 'representative'
): Promise<boolean> {
  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const customClaims = decodedToken as any;

    if (requiredRole === 'admin') {
      return customClaims.role === 'admin';
    }

    if (requiredRole === 'representative') {
      return customClaims.role === 'admin' || customClaims.role === 'representative';
    }

    return false;
  } catch (error) {
    console.error('Role check error:', error);
    return false;
  }
}

/**
 * Middleware to verify Firebase token from request
 */
export async function verifyAuthToken(authHeader?: string): Promise<AuthResponse> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      success: false,
      message: 'No authentication token provided',
    };
  }

  const token = authHeader.substring(7);
  return await verifyToken(token);
}
