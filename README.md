# TIGON IQ

**AI-Powered Customer Support Chatbot Platform**

A comprehensive, enterprise-grade customer service platform built with Firebase, React, and multi-AI provider support for TIGON Golf Carts.

![TIGON IQ](https://img.shields.io/badge/TIGON-IQ-af1f31?style=for-the-badge)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

---

## 🎯 Features

### 🤖 Multi-AI Provider Support
- **Claude** (Anthropic) - Primary AI provider
- **ChatGPT** (OpenAI) - GPT-4o, GPT-4 Turbo
- **Grok** (xAI) - Latest Grok models
- **Gemini** (Google) - Gemini Pro

### 🔐 Secure Authentication
- Firebase Authentication
- Email domain restriction (`@tigongolfcarts.com` only)
- Role-based access control (Admin, Representative)
- Custom claims for permissions

### 💬 Real-Time Chat System
- WebSocket-based real-time messaging
- Typing indicators
- Read receipts
- AI-assisted conversations with human handoff
- Multi-domain support

### 📁 File & Image Upload
- Profile picture uploads
- Chat file attachments (images, documents, audio)
- Firebase Storage integration
- Automatic file type validation
- Size limits and security

### 📊 Admin Dashboard
- Real-time conversation management
- Team member management
- Widget customization
- AI configuration
- Analytics and statistics
- Integration management (Email, Slack, Trello)

### 🎨 TIGON Golf Carts Branding
- **Primary Color**: RED `#af1f31`
- **Secondary Color**: BLUE `#0e4671`
- **Background**: WHITE `#FFFFFF`
- Custom color theme throughout
- Dark mode support

### 🌐 Embeddable Widget
- Easy website integration
- Customizable appearance
- Mobile responsive
- Real-time updates

### 📱 Mobile Apps (Coming Soon)
- React Native for Android
- React Native for iOS
- Push notifications
- Same features as web dashboard

---

## 🏗️ Architecture

```
TIGON IQ
├── Client (React + TypeScript + Vite)
│   ├── Pages (Dashboard, Conversations, Settings)
│   ├── Components (Chat, Widgets, Forms)
│   ├── Hooks (Auth, Firebase, WebSocket)
│   └── Lib (Firebase client, utilities)
│
├── Server (Node.js + Express + TypeScript)
│   ├── Config (Firebase Admin, Firebase Client)
│   ├── Services
│   │   ├── AI Providers (Claude, ChatGPT, Grok, Gemini)
│   │   ├── Firebase Auth
│   │   ├── Firestore Database
│   │   ├── Firebase Storage
│   │   └── Email Notifications
│   ├── Routes (REST API + WebSocket)
│   └── Middleware (Auth, CORS, Error handling)
│
└── Database (Firebase Firestore)
    ├── users
    ├── websites
    ├── conversations
    ├── messages
    ├── settings
    └── integration_logs
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ and npm
- Firebase project (see [FIREBASE_SETUP_GUIDE.md](./FIREBASE_SETUP_GUIDE.md))
- API keys for AI providers

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Tigon-Golf-Carts-LLC/TIGON_IQ.git
   cd TIGON_IQ
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**

   Follow the detailed guide: [FIREBASE_SETUP_GUIDE.md](./FIREBASE_SETUP_GUIDE.md)

4. **Configure environment variables**

   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```

   Fill in your Firebase credentials and API keys:
   ```bash
   # Firebase Configuration
   FIREBASE_API_KEY=your-api-key
   FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   FIREBASE_APP_ID=your-app-id

   # Firebase Admin SDK
   FIREBASE_ADMIN_PROJECT_ID=your-project-id
   FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

   # AI Providers
   DEFAULT_AI_PROVIDER=claude
   ANTHROPIC_API_KEY=sk-ant-your-key
   OPENAI_API_KEY=sk-your-key
   GROK_API_KEY=your-grok-key
   GEMINI_API_KEY=your-gemini-key

   # Email Domain Restriction
   ALLOWED_EMAIL_DOMAIN=tigongolfcarts.com

   # Session Secret
   SESSION_SECRET=your-random-secret-here
   PORT=5000
   ```

   Also add client-side variables (Vite will pick these up):
   ```bash
   # Client-side Firebase
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   VITE_ALLOWED_EMAIL_DOMAIN=tigongolfcarts.com
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:5000`

---

## 📖 Usage

### Register Your First Admin User

1. Navigate to the login page
2. Click "Sign Up"
3. Use your `@tigongolfcarts.com` email
4. After registration, set admin role via Firebase CLI or Node script:

   ```javascript
   import { adminAuth } from './server/config/firebase-admin.js';

   const email = 'your-admin@tigongolfcarts.com';
   const user = await adminAuth.getUserByEmail(email);
   await adminAuth.setCustomUserClaims(user.uid, { role: 'admin' });
   ```

### Configure the Chatbot

1. Log in to the admin dashboard
2. Go to **Settings** > **AI Configuration**
3. Choose your AI provider (Claude, ChatGPT, Grok, or Gemini)
4. Customize the AI prompt for TIGON Golf Carts expertise
5. Set business hours and auto-response settings

### Add Your Website

1. Go to **Websites** in the sidebar
2. Click **"Add Website"**
3. Enter your domain (e.g., `tigongolfcarts.com`)
4. Copy the embed code
5. Paste into your website before `</body>` tag:

   ```html
   <script src="https://tigoniq.com/widget/chatbot.js"
           data-domain="tigongolfcarts.com"></script>
   ```

### Manage Conversations

1. Go to **Conversations**
2. View real-time customer chats
3. Click any conversation to join
4. AI will handle initial responses
5. Representatives can take over anytime

### Customize Widget

1. Go to **Widget Settings**
2. Customize:
   - Colors (defaults to TIGON branding)
   - Welcome message
   - Position (bottom-right, bottom-left, etc.)
   - Avatar image
3. Changes apply instantly to all websites

---

## 🛠️ Development

### Project Structure

```
TIGON_IQ/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Route pages
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utilities and Firebase client
│   │   └── main.tsx       # App entry point
│   └── index.html
│
├── server/                # Express backend
│   ├── config/            # Firebase and environment config
│   ├── services/          # Business logic
│   │   ├── ai-providers.ts       # Multi-AI integration
│   │   ├── firebase-auth.ts      # Authentication
│   │   ├── firestore.ts          # Database operations
│   │   └── firebase-storage.ts   # File uploads
│   ├── routes.ts          # API endpoints
│   ├── auth.ts            # Auth middleware
│   └── index.ts           # Server entry point
│
├── shared/                # Shared types
│   └── schema.ts          # Database schema
│
├── api/                   # Vercel serverless functions
│   └── index.ts
│
├── .env.example           # Environment variables template
├── FIREBASE_SETUP_GUIDE.md # Detailed Firebase setup
└── README.md              # This file
```

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run check        # TypeScript type checking
```

### Tech Stack

**Frontend:**
- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui (Radix UI)
- TanStack Query
- Wouter (routing)
- Framer Motion

**Backend:**
- Node.js
- Express.js
- TypeScript
- Firebase Admin SDK
- WebSocket (ws)
- OpenAI SDK
- Anthropic SDK
- Google Generative AI SDK

**Database & Auth:**
- Firebase Firestore
- Firebase Authentication
- Firebase Storage

**AI Providers:**
- Anthropic Claude
- OpenAI GPT
- xAI Grok
- Google Gemini

---

## 🔐 Security

### Email Domain Restriction

Only users with `@tigongolfcarts.com` email addresses can register and access the platform.

### Role-Based Access Control

- **Admin**: Full system access
- **Representative**: Conversation management, profile updates
- **User**: Limited access (future customer portal)

### Firebase Security Rules

- Firestore rules enforce authentication and role-based access
- Storage rules validate file types and sizes
- Custom claims prevent privilege escalation

### API Security

- CORS configured for allowed domains
- Environment variables for sensitive data
- Firebase ID token verification on all endpoints
- Rate limiting (recommended for production)

---

## 🌐 Deployment

### Deploy to Vercel

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   vercel --prod
   ```

3. **Set environment variables** in Vercel dashboard

### Deploy to Firebase Hosting

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Initialize Firebase**
   ```bash
   firebase init hosting
   ```

3. **Deploy**
   ```bash
   npm run build
   firebase deploy --only hosting
   ```

---

## 📱 Mobile App (Coming Soon)

React Native apps for iOS and Android with:
- Same features as web dashboard
- Push notifications
- Offline support
- Biometric authentication

---

## 🤝 Contributing

This is a private repository for TIGON Golf Carts. Internal contributions only.

---

## 📄 License

Proprietary - TIGON Golf Carts LLC

---

## 📞 Support

For questions or issues:
- **Email**: support@tigongolfcarts.com
- **Website**: https://tigoniq.com
- **Internal**: Contact the development team

---

## 🎯 Roadmap

- [x] Firebase integration
- [x] Multi-AI provider support
- [x] File upload functionality
- [x] TIGON branding colors
- [ ] Mobile apps (Android & iOS)
- [ ] Advanced analytics
- [ ] Voice message support
- [ ] Video chat capability
- [ ] CRM integration
- [ ] Advanced AI training interface

---

## 🙏 Acknowledgments

Built with:
- [Firebase](https://firebase.google.com/)
- [Anthropic Claude](https://www.anthropic.com/)
- [OpenAI](https://openai.com/)
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)

---

**TIGON IQ** - Intelligent Customer Support for TIGON Golf Carts 🏌️‍♂️⚡

Made with ❤️ by the TIGON development team
