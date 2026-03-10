# ☁️ GCP Cloud Storage App

A full-stack cloud storage web application (like Google Drive) where users can sign up, log in, and upload, view, and download all types of files including photos and videos — built on **Google Cloud Platform**.

---

## 🏗️ Architecture Overview

```
User (Browser)
      │
      ▼
Firebase Auth ──────── (Email/Password + Google OAuth)
      │
      ▼
React Frontend (Firebase Hosting)
      │
      ▼
Node.js/Express API (Cloud Run)
      │
      ├──► Google Cloud Storage  (Files, Photos, Videos)
      │         └── Signed URLs for secure upload/download
      │
      └──► Firestore (File metadata: name, size, type, userId, uploadedAt)
```

---

## 🛠️ GCP Services Used

| Service | Purpose |
|---|---|
| **Firebase Authentication** | Email/Password and Google OAuth login |
| **Google Cloud Storage (GCS)** | Store all uploaded files per user |
| **Firestore** | Store file metadata (name, size, type, date) |
| **Cloud Run** | Host the Node.js/Express backend API |
| **Firebase Hosting** | Host the React frontend |
| **IAM + Signed URLs** | Secure, time-limited access to files |

---

## ✅ Features

- 🔐 **Authentication** — Email/password sign-up & login, Google OAuth, protected routes
- 📤 **File Upload** — Upload any file type with a drag-and-drop interface + progress bar
- 🖼️ **File Preview** — Inline image thumbnails and video previews
- 📥 **File Download** — Signed URL-based secure downloads
- 🗑️ **File Delete** — Removes file from GCS and Firestore simultaneously
- 📱 **Responsive UI** — Works on mobile and desktop

---

## 📁 Project Structure

```
gcp-cloud-stroage-app/
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js                  # Router + protected routes
│   │   ├── index.js                # React entry point
│   │   ├── firebase.js             # Firebase app initialization
│   │   ├── hooks/
│   │   │   └── useAuthState.js     # Auth state listener hook
│   │   ├── components/
│   │   │   ├── Login.js            # Email + Google login
│   │   │   ├── Signup.js           # Registration form
│   │   │   ├── Dashboard.js        # File grid dashboard
│   │   │   ├── FileUpload.js       # Upload with progress bar
│   │   │   ├── FileCard.js         # File card with preview/download/delete
│   │   │   └── Navbar.js           # Top navigation bar
│   │   └── styles/
│   │       └── App.css             # Responsive styles
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── index.js                    # Express server entry point
│   ├── middleware/
│   │   └── auth.js                 # Firebase token verification
│   ├── routes/
│   │   ├── upload.js               # POST /get-upload-url
│   │   ├── files.js                # GET /files, GET /files/:id/download
│   │   └── delete.js               # DELETE /files/:fileId
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
│
├── .github/
│   └── workflows/
│       └── deploy.yml              # CI/CD: Cloud Run + Firebase Hosting
│
└── README.md
```

---

## 🚀 Prerequisites

- [Node.js 18+](https://nodejs.org/)
- [Google Cloud SDK (`gcloud`)](https://cloud.google.com/sdk/docs/install)
- [Firebase CLI](https://firebase.google.com/docs/cli) (`npm install -g firebase-tools`)
- A GCP project with billing enabled
- A Firebase project (can be linked to the same GCP project)

---

## 🔧 Step-by-Step Setup

### 1. Create a GCP Project

```bash
gcloud projects create YOUR_PROJECT_ID --name="GCP Cloud Storage App"
gcloud config set project YOUR_PROJECT_ID
```

### 2. Enable Required APIs

```bash
gcloud services enable \
  storage.googleapis.com \
  firestore.googleapis.com \
  run.googleapis.com \
  iam.googleapis.com \
  artifactregistry.googleapis.com
```

### 3. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** and link it to your GCP project
3. Enable **Authentication** → Sign-in methods → Email/Password & Google
4. Create a Firestore database in **production mode**

### 4. Create a GCS Bucket

```bash
gsutil mb -p YOUR_PROJECT_ID -l us-central1 gs://YOUR_BUCKET_NAME
```

Configure CORS for the bucket (save as `cors.json`):

```json
[
  {
    "origin": ["*"],
    "method": ["GET", "PUT", "POST", "DELETE", "HEAD"],
    "responseHeader": ["Content-Type", "Authorization"],
    "maxAgeSeconds": 3600
  }
]
```

```bash
gsutil cors set cors.json gs://YOUR_BUCKET_NAME
```

### 5. Create a Service Account

```bash
# Create service account
gcloud iam service-accounts create cloud-storage-sa \
  --display-name="Cloud Storage App SA"

# Grant roles
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:cloud-storage-sa@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/storage.admin"

gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:cloud-storage-sa@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/datastore.user"

gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:cloud-storage-sa@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/firebase.admin"

# Download JSON key
gcloud iam service-accounts keys create backend/serviceAccount.json \
  --iam-account=cloud-storage-sa@YOUR_PROJECT_ID.iam.gserviceaccount.com
```

### 6. Configure Environment Variables

**Backend** — copy and fill in `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

```
GCP_PROJECT_ID=your_project_id
GCP_BUCKET_NAME=your_bucket_name
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccount.json
```

**Frontend** — copy and fill in `frontend/.env`:

```bash
cp frontend/.env.example frontend/.env
```

```
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_BACKEND_URL=http://localhost:8080
```

> Get the Firebase values from: Firebase Console → Project Settings → Your apps → Web app config.

### 7. Run the Backend Locally

```bash
cd backend
npm install
npm run dev   # uses nodemon for hot-reload
```

Server starts at `http://localhost:8080`

### 8. Run the Frontend Locally

```bash
cd frontend
npm install
npm start
```

App opens at `http://localhost:3000`

### 9. Deploy to GCP

#### Deploy Backend to Cloud Run

```bash
cd backend
gcloud run deploy gcp-cloud-storage-backend \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GCP_PROJECT_ID=YOUR_PROJECT_ID,GCP_BUCKET_NAME=YOUR_BUCKET_NAME
```

Copy the Cloud Run URL and set it as `REACT_APP_BACKEND_URL` in your frontend `.env`.

#### Deploy Frontend to Firebase Hosting

```bash
cd frontend
npm run build
firebase login
firebase init hosting   # select the build/ directory as public
firebase deploy --only hosting
```

---

## 🔒 Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /files/{fileId} {
      allow read, write: if request.auth != null
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null
        && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

Deploy the rules:

```bash
firebase deploy --only firestore:rules
```

---

## ⚙️ CI/CD with GitHub Actions

The `.github/workflows/deploy.yml` workflow triggers on every push to `main` and:

1. Builds & deploys the backend Docker image to Cloud Run
2. Builds the React frontend and deploys to Firebase Hosting

### Required GitHub Secrets

| Secret | Description |
|---|---|
| `GCP_PROJECT_ID` | Your GCP project ID |
| `GCP_BUCKET_NAME` | Your GCS bucket name |
| `GCP_SA_KEY` | Service account JSON (base64 or raw JSON) |
| `REACT_APP_FIREBASE_API_KEY` | Firebase web config |
| `REACT_APP_FIREBASE_AUTH_DOMAIN` | Firebase web config |
| `REACT_APP_FIREBASE_PROJECT_ID` | Firebase web config |
| `REACT_APP_FIREBASE_STORAGE_BUCKET` | Firebase web config |
| `REACT_APP_FIREBASE_MESSAGING_SENDER_ID` | Firebase web config |
| `REACT_APP_FIREBASE_APP_ID` | Firebase web config |
| `REACT_APP_BACKEND_URL` | Deployed Cloud Run URL |
| `FIREBASE_SERVICE_ACCOUNT` | Firebase hosting service account JSON |

---

## 💰 Free Tier Cost Estimate

| Service | Free Tier |
|---|---|
| Cloud Storage | 5 GB storage + 1 GB egress/month |
| Firestore | 1 GB storage + 50K reads + 20K writes/day |
| Cloud Run | 2M requests + 360K GB-seconds/month |
| Firebase Hosting | 10 GB storage + 360 MB/day transfer |
| Firebase Auth | 10,000 users/month |

> 💡 New GCP accounts receive **$300 free credits** — more than enough to build and test this app!

---

## 🖼️ Screenshots

> _Add screenshots of the Login, Signup, and Dashboard pages here after setup._

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

