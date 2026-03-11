# ☁️ CloudStore — GCP Native Cloud Storage App

![Node.js](https://img.shields.io/badge/Node.js-18%2B-green) ![React](https://img.shields.io/badge/React-18-blue) ![GCP](https://img.shields.io/badge/GCP-Native-orange) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)

> A full-stack cloud storage application built **entirely on GCP with NO Firebase dependency**. Uses custom JWT authentication, Cloud SQL PostgreSQL, Cloud Firestore, and Google Cloud Storage.

---

## 🏗️ Architecture

```
User (Browser)
      ↓
React Frontend (Cloud Run)
      ↓
Node.js Backend API (Cloud Run)
      ↓
┌─────────────────────────────────────────────────┐
│  Cloud SQL (PostgreSQL)  │  Cloud Firestore       │
│  Users + Sessions        │  File Metadata         │
└─────────────────────────────────────────────────┘
      ↓
Google Cloud Storage Bucket
(Files, Photos, Videos)
```

---

## 🛠️ GCP Services Used

| Service | Purpose |
|---|---|
| **Cloud Run** | Host backend API and React frontend |
| **Cloud SQL (PostgreSQL)** | Store users and refresh tokens |
| **Cloud Firestore** | Store file metadata (via GCP REST API) |
| **Google Cloud Storage** | Store uploaded files with Signed URLs |
| **Artifact Registry** | Store Docker images for Cloud Run |
| **Cloud Build** | CI/CD pipeline via GitHub Actions |
| **IAM + Signed URLs** | Secure, time-limited file access |

---

## ✅ Features

- 🔐 **Custom JWT Auth** — Email/password sign-up & login with access + refresh tokens
- 📤 **File Upload** — Drag-and-drop interface with progress bar via GCS Signed URLs
- 🖼️ **File Preview** — Inline image thumbnails and video previews
- 📥 **File Download** — Signed URL-based secure downloads
- 🗑️ **File Delete** — Removes file from GCS and Firestore simultaneously
- 📱 **Responsive UI** — Mobile-first design
- 🔒 **Security** — bcrypt password hashing, helmet.js headers, rate limiting

---

## 📁 Project Structure

```
gcp-cloud-stroage-app/
├── frontend/
│   ├── src/
│   │   ├── api.js                  # Axios instance with JWT interceptors
│   │   ├── context/AuthContext.js  # Auth state management
│   │   └── components/             # Login, Signup, Dashboard, FileUpload, FileCard, Navbar
│   └── package.json
├── backend/
│   ├── config/db.js                # Cloud SQL connection pool
│   ├── middleware/auth.js          # JWT verification
│   ├── routes/
│   │   ├── auth.js                 # /auth/signup, /auth/login, /auth/refresh, /auth/logout, /auth/me
│   │   ├── upload.js               # /api/get-upload-url
│   │   ├── files.js                # /api/files, /api/files/:id/download
│   │   └── delete.js               # DELETE /api/files/:id
│   └── package.json
├── database/
│   └── init.sql                    # PostgreSQL schema
└── .github/workflows/deploy.yml    # GitHub Actions CI/CD
```

---

## 🚀 Prerequisites

- [Node.js 18+](https://nodejs.org/)
- [Google Cloud SDK](https://cloud.google.com/sdk/docs/install)
- A GCP project with billing enabled

---

## ⚙️ Step-by-Step Setup

### 1. Create GCP Project & Enable APIs

```bash
gcloud projects create your-project-id
gcloud config set project your-project-id

gcloud services enable \
  run.googleapis.com \
  sqladmin.googleapis.com \
  firestore.googleapis.com \
  storage.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com
```

### 2. Create Cloud SQL PostgreSQL Instance

```bash
gcloud sql instances create cloudstorageapp-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=us-central1

gcloud sql databases create cloudstorageapp --instance=cloudstorageapp-db
gcloud sql users set-password postgres --instance=cloudstorageapp-db --password=your_password
```

### 3. Run `database/init.sql`

```bash
gcloud sql connect cloudstorageapp-db --user=postgres
# paste contents of database/init.sql
```

### 4. Create Cloud Firestore Database

```bash
gcloud firestore databases create --location=us-central
```

### 5. Create GCS Bucket

```bash
gsutil mb -l us-central1 gs://your-bucket-name
```

### 6. Create Service Account

```bash
gcloud iam service-accounts create cloudstore-sa \
  --display-name="CloudStore Service Account"

# Grant required roles
gcloud projects add-iam-policy-binding your-project-id \
  --member="serviceAccount:cloudstore-sa@your-project-id.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"

gcloud projects add-iam-policy-binding your-project-id \
  --member="serviceAccount:cloudstore-sa@your-project-id.iam.gserviceaccount.com" \
  --role="roles/storage.admin"

gcloud projects add-iam-policy-binding your-project-id \
  --member="serviceAccount:cloudstore-sa@your-project-id.iam.gserviceaccount.com" \
  --role="roles/datastore.user"

# Download key
gcloud iam service-accounts keys create serviceAccount.json \
  --iam-account=cloudstore-sa@your-project-id.iam.gserviceaccount.com
```

### 7. Configure Environment Variables

**Backend** (`backend/.env` — copy from `backend/.env.example`):
```env
PORT=8080
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRES_IN=7d
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cloudstorageapp
DB_USER=postgres
DB_PASSWORD=your_db_password
GCP_PROJECT_ID=your_project_id
GCP_BUCKET_NAME=your_bucket_name
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccount.json
FRONTEND_URL=http://localhost:3000
```

**Frontend** (`frontend/.env` — copy from `frontend/.env.example`):
```env
REACT_APP_BACKEND_URL=http://localhost:8080
```

### 8. Run Locally

```bash
# Terminal 1 — Backend
cd backend
npm install
node index.js
# ✅ Server on http://localhost:8080

# Terminal 2 — Frontend
cd frontend
npm install
npm start
# ✅ App on http://localhost:3000
```

### 9. Deploy to Cloud Run

```bash
# Backend
cd backend
gcloud run deploy gcp-cloud-storage-backend \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated

# Frontend
cd frontend
npm run build
# (build is deployed via GitHub Actions)
```

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | No | Register with email/password |
| POST | `/auth/login` | No | Login, receive JWT tokens |
| POST | `/auth/refresh` | No | Refresh access token |
| POST | `/auth/logout` | No | Invalidate refresh token |
| GET | `/auth/me` | JWT | Get current user info |
| POST | `/api/get-upload-url` | JWT | Generate GCS signed upload URL |
| GET | `/api/files` | JWT | List user's files |
| GET | `/api/files/:id/download` | JWT | Get signed download URL |
| DELETE | `/api/files/:id` | JWT | Delete file from GCS + Firestore |
| GET | `/health` | No | Health check |

---

## 🔒 GitHub Actions Secrets

Set these in your repository's **Settings → Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `GCP_PROJECT_ID` | Your GCP project ID |
| `GCP_SA_KEY` | Service account JSON key (base64 encoded) |
| `GCP_REGION` | e.g. `us-central1` |
| `BUCKET_NAME` | GCS bucket name |
| `JWT_SECRET` | Random 32+ char string |
| `REFRESH_TOKEN_SECRET` | Random 32+ char string |
| `DB_HOST` | Cloud SQL host or socket |
| `DB_NAME` | Database name |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `CLOUD_SQL_CONNECTION_NAME` | `project:region:instance` |
| `FRONTEND_URL` | Frontend Cloud Run URL |
| `REACT_APP_BACKEND_URL` | Backend Cloud Run URL |

---

## 🛠️ Troubleshooting

**Cloud SQL connection issues in Cloud Run:**
- Set `CLOUD_SQL_CONNECTION_NAME=project:region:instance`
- Ensure Cloud SQL Auth Proxy is not needed (Cloud Run handles it via socket)

**Signed URL errors:**
- The service account needs `roles/storage.admin` or `roles/iam.serviceAccountTokenCreator`
- Ensure `GOOGLE_APPLICATION_CREDENTIALS` points to valid JSON key

**JWT errors:**
- Ensure `JWT_SECRET` is at least 32 characters
- Check token expiry (`JWT_EXPIRES_IN=1h`, `REFRESH_TOKEN_EXPIRES_IN=7d`)

---

## 📄 License

MIT
