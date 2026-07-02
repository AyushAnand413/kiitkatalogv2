# Paper Upload Implementation Guide

## Overview

The admin paper upload flow has been fully implemented with **zero-egress architecture** — PDFs upload directly from the browser to Cloudflare R2, bypassing the server entirely.

### Architecture

```
1. Admin requests presigned URL → Backend validates & signs URL
2. Admin uploads PDF directly to R2 using presigned URL (NO server touch)
3. Admin sends paper metadata → Backend creates MongoDB record
```

## Setup Steps

### 1. **Environment Variables** (`.env.local`)

```bash
# Cloudflare R2
R2_ACCOUNT_ID=your_account_id_here
R2_ACCESS_KEY_ID=your_access_key
R2_SECRET_ACCESS_KEY=your_secret_key
R2_BUCKET_NAME=papers

# Admin Access (comma-separated emails)
ADMIN_EMAILS=admin@kiit.edu,professor@kiit.edu

# Existing variables (if not already set)
MONGODB_URI=your_mongodb_connection_string
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate_a_random_string
```

### 2. **NextAuth Configuration** (Optional Enhancement)

Update `app/api/auth/[...nextauth]/route.ts` to automatically assign ADMIN role:

```typescript
async signIn() {
  const adminEmails = (process.env.ADMIN_EMAILS || '').split(',');
  const userEmail = profile?.email;
  
  // Create or find user
  await dbConnect();
  let user = await User.findOne({ email: userEmail });
  
  if (!user) {
    user = await User.create({
      email: userEmail,
      role: adminEmails.includes(userEmail) ? 'ADMIN' : 'STUDENT',
    });
  }
  
  return true;
}
```

### 3. **Add Upload Component to Admin Dashboard**

In `app/(admin)/admin/dashboard/page.tsx`:

```typescript
'use client';

import PaperUploadForm from '../_components/PaperUploadForm';

export default function AdminDashboard() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      <PaperUploadForm />
    </div>
  );
}
```

## API Endpoints

### Generate Presigned URL
```
POST /api/admin/upload/generate-url

Response:
{
  "success": true,
  "presignedUrl": "https://...",
  "s3Key": "papers/1234567890-uuid.pdf"
}
```

### Create Paper Metadata
```
POST /api/admin/papers

Body:
{
  "subjectId": "ObjectId",
  "year": 2026,
  "paperType": "endsem",
  "r2StorageKey": "papers/1234567890-uuid.pdf"
}

Response:
{
  "success": true,
  "paper": { ... }
}
```

## Upload Component Features

✅ Direct R2 upload (presigned URL)  
✅ PDF validation (type + size limit)  
✅ Progress tracking (0% → 100%)  
✅ Error handling & messages  
✅ Form validation  
✅ Admin-only access  

## File Size Limits

- Max 50MB per file (configured in component)
- Adjust in `PaperUploadForm.tsx` if needed

## Next Steps

1. ✅ **Now**: Set environment variables in `.env.local`
2. ✅ **Next**: Update `app/(admin)/admin/dashboard/page.tsx` to use PaperUploadForm
3. 📋 **Future**: Implement async OCR/AI extraction job (`lib/queue.ts`)

## Troubleshooting

**"Failed to generate presigned URL"**
- Check R2 credentials in `.env.local`
- Verify bucket name matches

**"Unauthorized: Admin access required"**
- Add your email to `ADMIN_EMAILS` env variable
- Restart dev server

**"File size must be less than 50MB"**
- Reduce PDF file size or update limit in component

---

For detailed architecture, see `/memories/session/upload-flow-setup.md`
