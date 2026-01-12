/**
 * Firestore Database Service
 * Handles all database operations for TIGON IQ
 */

import { adminDb } from '../config/firebase-admin.js';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  type DocumentData,
  type QueryConstraint,
} from 'firebase/firestore';
import { db } from '../config/firebase.js';

// Type definitions matching the schema
export interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'admin' | 'representative' | 'user';
  status: 'online' | 'offline' | 'away';
  lastSeen?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Website {
  id: string;
  domain: string;
  name?: string;
  enabled: boolean;
  allowedPages?: string[];
  blockedPages?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Conversation {
  id: string;
  websiteId: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  assignedRepId?: string;
  status: 'active' | 'resolved' | 'pending';
  aiAssisted: boolean;
  aiProvider?: string;
  lastMessageAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId?: string;
  senderType: 'customer' | 'representative' | 'ai';
  content: string;
  type: 'text' | 'file' | 'image' | 'voice';
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  read: boolean;
  createdAt: Date;
}

export interface Settings {
  id: string;
  type: 'widget' | 'ai' | 'email' | 'integration';
  config: Record<string, any>;
  updatedAt: Date;
  updatedBy?: string;
}

// Collection names
const COLLECTIONS = {
  USERS: 'users',
  WEBSITES: 'websites',
  CONVERSATIONS: 'conversations',
  MESSAGES: 'messages',
  SETTINGS: 'settings',
  INTEGRATION_LOGS: 'integration_logs',
} as const;

/**
 * Helper function to convert Firestore timestamp to Date
 */
function timestampToDate(timestamp: any): Date {
  if (timestamp?.toDate) {
    return timestamp.toDate();
  }
  if (timestamp instanceof Date) {
    return timestamp;
  }
  return new Date();
}

// ==================== USER OPERATIONS ====================

export async function createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
  const userRef = adminDb.collection(COLLECTIONS.USERS).doc();
  const now = new Date();

  const user: User = {
    id: userRef.id,
    ...userData,
    createdAt: now,
    updatedAt: now,
  };

  await userRef.set({
    ...user,
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  });

  return user;
}

export async function getUserById(userId: string): Promise<User | null> {
  const userDoc = await adminDb.collection(COLLECTIONS.USERS).doc(userId).get();

  if (!userDoc.exists) {
    return null;
  }

  const data = userDoc.data()!;
  return {
    id: userDoc.id,
    email: data.email,
    displayName: data.displayName,
    photoURL: data.photoURL,
    role: data.role,
    status: data.status,
    lastSeen: data.lastSeen ? timestampToDate(data.lastSeen) : undefined,
    createdAt: timestampToDate(data.createdAt),
    updatedAt: timestampToDate(data.updatedAt),
  };
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const snapshot = await adminDb.collection(COLLECTIONS.USERS)
    .where('email', '==', email)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  const data = doc.data();

  return {
    id: doc.id,
    email: data.email,
    displayName: data.displayName,
    photoURL: data.photoURL,
    role: data.role,
    status: data.status,
    lastSeen: data.lastSeen ? timestampToDate(data.lastSeen) : undefined,
    createdAt: timestampToDate(data.createdAt),
    updatedAt: timestampToDate(data.updatedAt),
  };
}

export async function updateUser(userId: string, updates: Partial<User>): Promise<void> {
  await adminDb.collection(COLLECTIONS.USERS).doc(userId).update({
    ...updates,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteUser(userId: string): Promise<void> {
  await adminDb.collection(COLLECTIONS.USERS).doc(userId).delete();
}

export async function getAllUsers(): Promise<User[]> {
  const snapshot = await adminDb.collection(COLLECTIONS.USERS).get();

  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      email: data.email,
      displayName: data.displayName,
      photoURL: data.photoURL,
      role: data.role,
      status: data.status,
      lastSeen: data.lastSeen ? timestampToDate(data.lastSeen) : undefined,
      createdAt: timestampToDate(data.createdAt),
      updatedAt: timestampToDate(data.updatedAt),
    };
  });
}

export async function getRepresentatives(): Promise<User[]> {
  const snapshot = await adminDb.collection(COLLECTIONS.USERS)
    .where('role', '==', 'representative')
    .get();

  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      email: data.email,
      displayName: data.displayName,
      photoURL: data.photoURL,
      role: data.role,
      status: data.status,
      lastSeen: data.lastSeen ? timestampToDate(data.lastSeen) : undefined,
      createdAt: timestampToDate(data.createdAt),
      updatedAt: timestampToDate(data.updatedAt),
    };
  });
}

// ==================== WEBSITE OPERATIONS ====================

export async function createWebsite(websiteData: Omit<Website, 'id' | 'createdAt' | 'updatedAt'>): Promise<Website> {
  const websiteRef = adminDb.collection(COLLECTIONS.WEBSITES).doc();
  const now = new Date();

  const website: Website = {
    id: websiteRef.id,
    ...websiteData,
    createdAt: now,
    updatedAt: now,
  };

  await websiteRef.set({
    ...website,
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  });

  return website;
}

export async function getWebsiteByDomain(domain: string): Promise<Website | null> {
  const snapshot = await adminDb.collection(COLLECTIONS.WEBSITES)
    .where('domain', '==', domain)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  const data = doc.data();

  return {
    id: doc.id,
    domain: data.domain,
    name: data.name,
    enabled: data.enabled,
    allowedPages: data.allowedPages,
    blockedPages: data.blockedPages,
    createdAt: timestampToDate(data.createdAt),
    updatedAt: timestampToDate(data.updatedAt),
  };
}

export async function getAllWebsites(): Promise<Website[]> {
  const snapshot = await adminDb.collection(COLLECTIONS.WEBSITES).get();

  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      domain: data.domain,
      name: data.name,
      enabled: data.enabled,
      allowedPages: data.allowedPages,
      blockedPages: data.blockedPages,
      createdAt: timestampToDate(data.createdAt),
      updatedAt: timestampToDate(data.updatedAt),
    };
  });
}

export async function updateWebsite(websiteId: string, updates: Partial<Website>): Promise<void> {
  await adminDb.collection(COLLECTIONS.WEBSITES).doc(websiteId).update({
    ...updates,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteWebsite(websiteId: string): Promise<void> {
  await adminDb.collection(COLLECTIONS.WEBSITES).doc(websiteId).delete();
}

// ==================== CONVERSATION OPERATIONS ====================

export async function createConversation(
  conversationData: Omit<Conversation, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Conversation> {
  const conversationRef = adminDb.collection(COLLECTIONS.CONVERSATIONS).doc();
  const now = new Date();

  const conversation: Conversation = {
    id: conversationRef.id,
    ...conversationData,
    createdAt: now,
    updatedAt: now,
  };

  await conversationRef.set({
    ...conversation,
    lastMessageAt: Timestamp.fromDate(conversation.lastMessageAt),
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  });

  return conversation;
}

export async function getConversationById(conversationId: string): Promise<Conversation | null> {
  const doc = await adminDb.collection(COLLECTIONS.CONVERSATIONS).doc(conversationId).get();

  if (!doc.exists) {
    return null;
  }

  const data = doc.data()!;

  return {
    id: doc.id,
    websiteId: data.websiteId,
    customerId: data.customerId,
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    assignedRepId: data.assignedRepId,
    status: data.status,
    aiAssisted: data.aiAssisted,
    aiProvider: data.aiProvider,
    lastMessageAt: timestampToDate(data.lastMessageAt),
    createdAt: timestampToDate(data.createdAt),
    updatedAt: timestampToDate(data.updatedAt),
  };
}

export async function getConversations(filters?: {
  websiteId?: string;
  assignedRepId?: string;
  status?: string;
  limitCount?: number;
}): Promise<Conversation[]> {
  let queryRef = adminDb.collection(COLLECTIONS.CONVERSATIONS) as any;

  if (filters?.websiteId) {
    queryRef = queryRef.where('websiteId', '==', filters.websiteId);
  }

  if (filters?.assignedRepId) {
    queryRef = queryRef.where('assignedRepId', '==', filters.assignedRepId);
  }

  if (filters?.status) {
    queryRef = queryRef.where('status', '==', filters.status);
  }

  queryRef = queryRef.orderBy('lastMessageAt', 'desc');

  if (filters?.limitCount) {
    queryRef = queryRef.limit(filters.limitCount);
  }

  const snapshot = await queryRef.get();

  return snapshot.docs.map((doc: any) => {
    const data = doc.data();
    return {
      id: doc.id,
      websiteId: data.websiteId,
      customerId: data.customerId,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      assignedRepId: data.assignedRepId,
      status: data.status,
      aiAssisted: data.aiAssisted,
      aiProvider: data.aiProvider,
      lastMessageAt: timestampToDate(data.lastMessageAt),
      createdAt: timestampToDate(data.createdAt),
      updatedAt: timestampToDate(data.updatedAt),
    };
  });
}

export async function updateConversation(conversationId: string, updates: Partial<Conversation>): Promise<void> {
  const updateData: any = { ...updates, updatedAt: Timestamp.now() };

  if (updates.lastMessageAt) {
    updateData.lastMessageAt = Timestamp.fromDate(updates.lastMessageAt);
  }

  await adminDb.collection(COLLECTIONS.CONVERSATIONS).doc(conversationId).update(updateData);
}

// ==================== MESSAGE OPERATIONS ====================

export async function createMessage(messageData: Omit<Message, 'id'>): Promise<Message> {
  const messageRef = adminDb.collection(COLLECTIONS.MESSAGES).doc();

  const message: Message = {
    id: messageRef.id,
    ...messageData,
  };

  await messageRef.set({
    ...message,
    createdAt: Timestamp.fromDate(message.createdAt),
  });

  return message;
}

export async function getMessagesByConversation(conversationId: string, limitCount?: number): Promise<Message[]> {
  let queryRef = adminDb.collection(COLLECTIONS.MESSAGES)
    .where('conversationId', '==', conversationId)
    .orderBy('createdAt', 'asc') as any;

  if (limitCount) {
    queryRef = queryRef.limit(limitCount);
  }

  const snapshot = await queryRef.get();

  return snapshot.docs.map((doc: any) => {
    const data = doc.data();
    return {
      id: doc.id,
      conversationId: data.conversationId,
      senderId: data.senderId,
      senderType: data.senderType,
      content: data.content,
      type: data.type,
      fileUrl: data.fileUrl,
      fileName: data.fileName,
      fileType: data.fileType,
      fileSize: data.fileSize,
      read: data.read,
      createdAt: timestampToDate(data.createdAt),
    };
  });
}

export async function markMessageAsRead(messageId: string): Promise<void> {
  await adminDb.collection(COLLECTIONS.MESSAGES).doc(messageId).update({
    read: true,
  });
}

// ==================== SETTINGS OPERATIONS ====================

export async function getSettings(type: string): Promise<Settings | null> {
  const snapshot = await adminDb.collection(COLLECTIONS.SETTINGS)
    .where('type', '==', type)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  const data = doc.data();

  return {
    id: doc.id,
    type: data.type,
    config: data.config,
    updatedAt: timestampToDate(data.updatedAt),
    updatedBy: data.updatedBy,
  };
}

export async function updateSettings(
  type: string,
  config: Record<string, any>,
  updatedBy?: string
): Promise<void> {
  const snapshot = await adminDb.collection(COLLECTIONS.SETTINGS)
    .where('type', '==', type)
    .limit(1)
    .get();

  const updateData = {
    type,
    config,
    updatedAt: Timestamp.now(),
    updatedBy,
  };

  if (snapshot.empty) {
    // Create new settings document
    await adminDb.collection(COLLECTIONS.SETTINGS).add(updateData);
  } else {
    // Update existing settings
    await snapshot.docs[0].ref.update(updateData);
  }
}

// ==================== STATISTICS ====================

export async function getStats() {
  const [
    totalConversations,
    activeConversations,
    totalRepresentatives,
    onlineRepresentatives,
  ] = await Promise.all([
    adminDb.collection(COLLECTIONS.CONVERSATIONS).count().get(),
    adminDb.collection(COLLECTIONS.CONVERSATIONS).where('status', '==', 'active').count().get(),
    adminDb.collection(COLLECTIONS.USERS).where('role', '==', 'representative').count().get(),
    adminDb.collection(COLLECTIONS.USERS)
      .where('role', '==', 'representative')
      .where('status', '==', 'online')
      .count().get(),
  ]);

  return {
    totalConversations: totalConversations.data().count,
    activeConversations: activeConversations.data().count,
    totalRepresentatives: totalRepresentatives.data().count,
    onlineRepresentatives: onlineRepresentatives.data().count,
  };
}
