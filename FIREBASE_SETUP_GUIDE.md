# TIGON IQ Firebase Setup Guide

This guide will walk you through setting up Firebase for the TIGON IQ chatbot platform.

## Prerequisites

- A Google account
- Access to the [Firebase Console](https://console.firebase.google.com/)

---

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or select your existing project
3. Enter project name: **TIGON-IQ** (or your preferred name)
4. (Optional) Enable Google Analytics
5. Click **"Create project"** and wait for it to be created

---

## Step 2: Enable Firebase Authentication

1. In your Firebase project, click **"Authentication"** in the left sidebar
2. Click **"Get started"**
3. Go to the **"Sign-in method"** tab
4. Click on **"Email/Password"**
5. Toggle **"Enable"** and click **"Save"**

### Configure Email Domain Restriction

Firebase doesn't natively support domain restrictions, so we handle this in our application code. The restriction to `@tigongolfcarts.com` emails is enforced server-side.

---

## Step 3: Set Up Cloud Firestore

1. Click **"Firestore Database"** in the left sidebar
2. Click **"Create database"**
3. Select **"Start in production mode"** (we'll set up rules next)
4. Choose your Cloud Firestore location (preferably close to your users):
   - `us-central1` (Iowa) - Recommended for USA
   - `europe-west1` (Belgium) - For Europe
   - Choose based on your primary user location
5. Click **"Enable"**

### Configure Firestore Security Rules

1. Go to the **"Rules"** tab in Firestore
2. Replace the default rules with the following:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }

    // Helper function to check if user email is from allowed domain
    function isAllowedDomain() {
      return request.auth.token.email.matches('.*@tigongolfcarts[.]com$');
    }

    // Helper function to check if user is admin
    function isAdmin() {
      return isAuthenticated() &&
             request.auth.token.role == 'admin';
    }

    // Helper function to check if user is representative or admin
    function isRepresentative() {
      return isAuthenticated() &&
             (request.auth.token.role == 'representative' ||
              request.auth.token.role == 'admin');
    }

    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated() && isAllowedDomain();
      allow create: if isAuthenticated() && isAllowedDomain();
      allow update: if isAuthenticated() &&
                      (request.auth.uid == userId || isAdmin());
      allow delete: if isAdmin();
    }

    // Websites collection
    match /websites/{websiteId} {
      allow read: if true; // Public read for widget
      allow write: if isAdmin();
    }

    // Conversations collection
    match /conversations/{conversationId} {
      allow read: if isRepresentative();
      allow create: if true; // Allow customers to create conversations
      allow update: if isRepresentative();
      allow delete: if isAdmin();
    }

    // Messages collection
    match /messages/{messageId} {
      allow read: if isRepresentative();
      allow create: if true; // Allow customers to send messages
      allow update: if isRepresentative();
      allow delete: if isAdmin();
    }

    // Settings collection
    match /settings/{settingId} {
      allow read: if isRepresentative();
      allow write: if isAdmin();
    }

    // Integration logs collection
    match /integration_logs/{logId} {
      allow read: if isAdmin();
      allow create: if isRepresentative();
      allow delete: if isAdmin();
    }
  }
}
```

3. Click **"Publish"**

---

## Step 4: Set Up Firebase Storage

1. Click **"Storage"** in the left sidebar
2. Click **"Get started"**
3. Click **"Next"** on the security rules screen
4. Select the same location as your Firestore database
5. Click **"Done"**

### Configure Storage Security Rules

1. Go to the **"Rules"** tab in Storage
2. Replace the default rules with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {

    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }

    function isAllowedDomain() {
      return request.auth.token.email.matches('.*@tigongolfcarts[.]com$');
    }

    function isValidImageSize() {
      return request.resource.size < 5 * 1024 * 1024; // 5MB
    }

    function isValidFileSize() {
      return request.resource.size < 10 * 1024 * 1024; // 10MB
    }

    function isImage() {
      return request.resource.contentType.matches('image/.*');
    }

    // Profile images
    match /profiles/{userId}/{fileName} {
      allow read: if true; // Public read
      allow write: if isAuthenticated() &&
                     isAllowedDomain() &&
                     isValidImageSize() &&
                     isImage();
    }

    // Chat images
    match /chat-images/{fileName} {
      allow read: if true; // Public read
      allow write: if isValidImageSize() && isImage();
    }

    // Chat files
    match /chat-files/{fileName} {
      allow read: if true; // Public read
      allow write: if isValidFileSize();
    }

    // Chat audio
    match /chat-audio/{fileName} {
      allow read: if true; // Public read
      allow write: if isValidFileSize();
    }
  }
}
```

3. Click **"Publish"**

---

## Step 5: Get Firebase Configuration

### Get Web App Configuration

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to **"Your apps"** section
3. Click the **Web icon** (`</>`) to add a web app
4. Enter app nickname: **TIGON IQ Web**
5. ✅ Check **"Also set up Firebase Hosting"** (optional)
6. Click **"Register app"**
7. Copy the `firebaseConfig` object - you'll need these values:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
   - `measurementId`

### Get Admin SDK Service Account

1. Still in **Project Settings**, click the **"Service accounts"** tab
2. Click **"Generate new private key"**
3. Click **"Generate key"** - this downloads a JSON file
4. **IMPORTANT**: Keep this file secure! Never commit it to git!
5. Open the JSON file and note:
   - `project_id`
   - `private_key`
   - `client_email`

---

## Step 6: Configure Environment Variables

### Server-Side (.env)

Create a `.env` file in the root directory and add:

```bash
# Firebase Configuration
FIREBASE_API_KEY=your-api-key-here
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your-sender-id
FIREBASE_APP_ID=your-app-id
FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# Firebase Admin SDK (from the JSON file you downloaded)
FIREBASE_ADMIN_PROJECT_ID=your-project-id
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Private-Key-Here\n-----END PRIVATE KEY-----\n"
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

# Email Domain Restriction
ALLOWED_EMAIL_DOMAIN=tigongolfcarts.com

# AI Provider Configuration
DEFAULT_AI_PROVIDER=claude
ANTHROPIC_API_KEY=sk-ant-your-key-here
OPENAI_API_KEY=sk-your-key-here
GROK_API_KEY=your-grok-key-here
GEMINI_API_KEY=your-gemini-key-here

# Other settings...
SESSION_SECRET=your-random-secret-here
PORT=5000
```

**IMPORTANT**: For `FIREBASE_ADMIN_PRIVATE_KEY`, copy the private_key value from the JSON file INCLUDING the quotes and newlines. It should look like:
```
"-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgk...[long string]...\n-----END PRIVATE KEY-----\n"
```

### Client-Side (.env in root, Vite will pick up VITE_ prefixed vars)

Add to your `.env` file:

```bash
# Client-side Firebase (Vite will expose VITE_ prefixed vars)
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
VITE_ALLOWED_EMAIL_DOMAIN=tigongolfcarts.com
```

---

## Step 7: Set Up Custom Claims (User Roles)

We use Firebase Custom Claims for role-based access control (admin, representative, user).

To set up your first admin user:

1. Register a user through the app with your `@tigongolfcarts.com` email
2. Go to Firebase Console > Authentication > Users
3. Copy the User UID
4. Open Firebase Console > Firestore > Run the following query or use our API:

Use this Node.js script (run once):

```javascript
import { adminAuth } from './server/config/firebase-admin.js';

const email = 'your-admin@tigongolfcarts.com';

async function setAdminRole() {
  const user = await adminAuth.getUserByEmail(email);
  await adminAuth.setCustomUserClaims(user.uid, { role: 'admin' });
  console.log(`✅ Admin role set for ${email}`);
}

setAdminRole();
```

Or use the Firebase CLI:
```bash
firebase auth:export users.json
# Edit the JSON to add customClaims
firebase auth:import users.json
```

---

## Step 8: Get AI Provider API Keys

### Anthropic Claude (Recommended)

1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Sign up or log in
3. Go to **API Keys**
4. Click **"Create Key"**
5. Copy the key starting with `sk-ant-`

### OpenAI (Optional)

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Go to **API Keys**
4. Click **"Create new secret key"**
5. Copy the key starting with `sk-`

### Grok (xAI) (Optional)

1. Go to [xAI Console](https://console.x.ai/)
2. Sign up for access (may require waitlist)
3. Get your API key

### Google Gemini (Optional)

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click **"Get API Key"**
3. Create or select a project
4. Copy your API key

---

## Step 9: Deploy Firebase Security

### Set up Firebase Functions (for advanced features)

```bash
npm install -g firebase-tools
firebase login
firebase init functions
```

Select:
- TypeScript
- ESLint
- Install dependencies

This sets up Cloud Functions for:
- Email verification
- User role management
- Automated backups

---

## Step 10: Test Your Setup

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Try to register with a `@tigongolfcarts.com` email
3. Check Firebase Console > Authentication to see the new user
4. Try uploading a profile image
5. Check Firebase Console > Storage to see the uploaded file
6. Send a chat message
7. Check Firebase Console > Firestore to see the data

---

## Troubleshooting

### "Firebase: Error (auth/unauthorized-domain)"

1. Go to Firebase Console > Authentication > Settings
2. Add your domain to **Authorized domains**:
   - `localhost`
   - `tigoniq.com`
   - `www.tigoniq.com`
   - Your Vercel preview domains

### "Permission denied" errors in Firestore

- Check your security rules are published
- Verify the user has the correct custom claims (role)
- Check the user's email domain

### "Storage: User does not have permission"

- Verify Storage security rules are published
- Check file size limits
- Verify file type restrictions

---

## Security Best Practices

1. **Never commit** `.env` files or service account JSON files to git
2. **Always use** environment variables for sensitive data
3. **Regularly rotate** API keys and service account keys
4. **Monitor** Firebase usage in the console
5. **Set up billing alerts** to avoid unexpected charges
6. **Enable App Check** for additional security (optional but recommended)

---

## Next Steps

Once Firebase is set up:

1. ✅ Register your first admin user
2. ✅ Set admin role using custom claims
3. ✅ Log in to the dashboard
4. ✅ Configure widget settings
5. ✅ Add your website domain
6. ✅ Customize AI prompts
7. ✅ Test the chatbot on your website

---

## Need Help?

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Auth Custom Claims](https://firebase.google.com/docs/auth/admin/custom-claims)

---

**TIGON IQ** - Powered by Firebase 🔥
