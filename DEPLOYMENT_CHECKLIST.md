# TIGON IQ Deployment Checklist

This checklist ensures a smooth deployment of TIGON IQ to production.

---

## Pre-Deployment

### 1. Firebase Setup
- [ ] Firebase project created
- [ ] Firebase Authentication enabled (Email/Password)
- [ ] Firestore database created and configured
- [ ] Firestore security rules deployed
- [ ] Firebase Storage enabled
- [ ] Storage security rules deployed
- [ ] Service account key downloaded
- [ ] Authorized domains configured

### 2. Environment Variables
- [ ] `.env` file created with all required variables
- [ ] Firebase credentials configured
- [ ] AI provider API keys added
- [ ] Email SMTP settings configured
- [ ] Session secret generated
- [ ] CORS allowed origins set

### 3. Domain Setup
- [ ] Domain purchased (tigoniq.com)
- [ ] DNS configured
- [ ] SSL certificate obtained (via Vercel/Firebase)
- [ ] Domain verified in Firebase

### 4. AI Provider Setup
- [ ] Anthropic API key obtained (recommended)
- [ ] OpenAI API key obtained (optional)
- [ ] Grok API key obtained (optional)
- [ ] Gemini API key obtained (optional)
- [ ] Default AI provider selected

### 5. Code Quality
- [ ] TypeScript types verified (`npm run check`)
- [ ] No console errors in development
- [ ] All features tested locally
- [ ] Security vulnerabilities checked (`npm audit`)

---

## Deployment Steps

### Option 1: Deploy to Vercel (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Configure Project**
   ```bash
   vercel
   ```
   - Select your team/account
   - Link to existing project or create new
   - Set project name: `tigon-iq`

4. **Set Environment Variables in Vercel**

   Go to Vercel Dashboard > Project > Settings > Environment Variables

   Add all variables from `.env`:
   ```
   FIREBASE_API_KEY
   FIREBASE_AUTH_DOMAIN
   FIREBASE_PROJECT_ID
   FIREBASE_STORAGE_BUCKET
   FIREBASE_MESSAGING_SENDER_ID
   FIREBASE_APP_ID
   FIREBASE_MEASUREMENT_ID
   FIREBASE_ADMIN_PROJECT_ID
   FIREBASE_ADMIN_PRIVATE_KEY
   FIREBASE_ADMIN_CLIENT_EMAIL
   ALLOWED_EMAIL_DOMAIN
   DEFAULT_AI_PROVIDER
   ANTHROPIC_API_KEY
   OPENAI_API_KEY
   GROK_API_KEY
   GEMINI_API_KEY
   SESSION_SECRET
   SMTP_HOST
   SMTP_PORT
   SMTP_SECURE
   SMTP_USER
   SMTP_PASSWORD
   EMAIL_FROM
   EMAIL_FROM_NAME
   VERCEL
   ALLOWED_ORIGINS

   # Client-side variables
   VITE_FIREBASE_API_KEY
   VITE_FIREBASE_AUTH_DOMAIN
   VITE_FIREBASE_PROJECT_ID
   VITE_FIREBASE_STORAGE_BUCKET
   VITE_FIREBASE_MESSAGING_SENDER_ID
   VITE_FIREBASE_APP_ID
   VITE_FIREBASE_MEASUREMENT_ID
   VITE_ALLOWED_EMAIL_DOMAIN
   ```

5. **Deploy to Production**
   ```bash
   vercel --prod
   ```

6. **Configure Custom Domain**
   - In Vercel Dashboard, go to Domains
   - Add `tigoniq.com` and `www.tigoniq.com`
   - Update DNS records as instructed

### Option 2: Deploy to Firebase Hosting

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**
   ```bash
   firebase login
   ```

3. **Initialize Firebase Hosting**
   ```bash
   firebase init hosting
   ```
   - Select your Firebase project
   - Set public directory: `dist/public`
   - Configure as single-page app: Yes
   - Don't overwrite index.html

4. **Build the Project**
   ```bash
   npm run build
   ```

5. **Deploy**
   ```bash
   firebase deploy --only hosting
   ```

6. **Configure Cloud Functions** (for API)
   ```bash
   firebase init functions
   firebase deploy --only functions
   ```

---

## Post-Deployment

### 1. First Admin User Setup

1. **Register via the website**
   - Go to https://tigoniq.com/auth
   - Click "Sign Up"
   - Use your `@tigongolfcarts.com` email

2. **Set admin role**
   ```bash
   npx tsx scripts/setup-admin.ts your-admin@tigongolfcarts.com
   ```

3. **Verify login**
   - Log in to https://tigoniq.com
   - Verify you see the admin dashboard

### 2. Configure the Chatbot

1. **Go to Settings > AI Configuration**
   - Set default AI provider
   - Customize system prompt with TIGON Golf Carts knowledge
   - Set business hours
   - Configure auto-responses

2. **Go to Widget Settings**
   - Customize colors (already set to TIGON branding)
   - Set welcome message
   - Upload company logo
   - Configure position and appearance

3. **Add Websites**
   - Go to Websites
   - Add `tigongolfcarts.com`
   - Copy embed code
   - Add to website

### 3. Team Setup

1. **Invite Representatives**
   - Share registration link
   - Have them register with `@tigongolfcarts.com` emails
   - Go to Representatives page
   - Set their roles if needed

2. **Set Up Profiles**
   - Each representative should upload a profile picture
   - Set display name
   - Update status

### 4. Integration Setup

1. **Email Notifications**
   - Configure SMTP in Settings > Integrations
   - Test email delivery
   - Set up notification rules

2. **Slack (Optional)**
   - Create Slack webhook
   - Add to Settings > Integrations
   - Test notifications

3. **Trello (Optional)**
   - Get Trello API credentials
   - Configure in Settings > Integrations

### 5. Testing

- [ ] Register a new representative account
- [ ] Test chatbot widget on website
- [ ] Send messages as customer
- [ ] Verify AI responses
- [ ] Test human handoff
- [ ] Upload files in chat
- [ ] Upload profile picture
- [ ] Test all AI providers
- [ ] Verify email notifications
- [ ] Check mobile responsiveness
- [ ] Test dark mode

### 6. Monitoring

1. **Firebase Console**
   - Monitor Authentication usage
   - Check Firestore operations
   - Review Storage usage
   - Set up billing alerts

2. **Vercel Dashboard** (if using Vercel)
   - Monitor bandwidth
   - Check function invocations
   - Review error logs

3. **Analytics**
   - Enable Google Analytics (optional)
   - Track conversation metrics
   - Monitor AI provider costs

### 7. Security

- [ ] Review Firestore security rules
- [ ] Review Storage security rules
- [ ] Set up Firebase App Check (recommended)
- [ ] Enable 2FA for admin accounts
- [ ] Set up backup/restore procedures
- [ ] Configure rate limiting
- [ ] Review CORS settings
- [ ] Audit user permissions

### 8. Backup

1. **Firestore Backup**
   ```bash
   gcloud firestore export gs://[BUCKET_NAME]
   ```

2. **Scheduled Backups**
   - Set up automated Firestore exports
   - Export user data weekly
   - Test restore procedures

### 9. Documentation

- [ ] Update internal wiki
- [ ] Create user guides for representatives
- [ ] Document custom AI prompts
- [ ] Document integration setup
- [ ] Create troubleshooting guide

### 10. Performance

- [ ] Enable CDN for static assets
- [ ] Configure caching headers
- [ ] Optimize images
- [ ] Enable compression
- [ ] Monitor API response times
- [ ] Set up uptime monitoring

---

## Maintenance

### Weekly
- [ ] Review error logs
- [ ] Check AI provider costs
- [ ] Monitor storage usage
- [ ] Review conversation quality

### Monthly
- [ ] Update dependencies (`npm update`)
- [ ] Review security advisories
- [ ] Audit user accounts
- [ ] Backup Firestore data
- [ ] Review AI model performance

### Quarterly
- [ ] Review and update AI prompts
- [ ] Analyze conversation metrics
- [ ] Update documentation
- [ ] Security audit
- [ ] Performance optimization

---

## Rollback Procedure

If issues occur after deployment:

1. **Vercel Rollback**
   ```bash
   vercel rollback
   ```
   Or use Vercel Dashboard > Deployments > Select previous deployment > Promote

2. **Firebase Rollback**
   ```bash
   firebase hosting:rollback
   ```

3. **Firestore Restore**
   ```bash
   gcloud firestore import gs://[BUCKET_NAME]/[EXPORT_FOLDER]
   ```

---

## Support Contacts

- **Firebase Support**: https://firebase.google.com/support
- **Vercel Support**: https://vercel.com/support
- **Anthropic Support**: https://support.anthropic.com/
- **Internal Team**: support@tigongolfcarts.com

---

## Emergency Contacts

- **Technical Lead**: [Contact Info]
- **DevOps Team**: [Contact Info]
- **TIGON IT**: [Contact Info]

---

**Last Updated**: January 2026

**Deployment Status**: ⬜ Not Started | 🔄 In Progress | ✅ Completed
