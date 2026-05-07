#!/bin/bash
# ============================================
# IPL Coach Simulator - Google Cloud Run Deploy
# ============================================
set -e

PROJECT_ID="${GCP_PROJECT_ID:-your-gcp-project-id}"
REGION="${GCP_REGION:-asia-south1}"
BACKEND_SERVICE="ipl-coach-backend"
FRONTEND_SERVICE="ipl-coach-frontend"
BACKEND_IMAGE="gcr.io/${PROJECT_ID}/${BACKEND_SERVICE}"
FRONTEND_IMAGE="gcr.io/${PROJECT_ID}/${FRONTEND_SERVICE}"

echo "🚀 Deploying IPL Coach Simulator to Google Cloud Run..."
echo "Project: $PROJECT_ID | Region: $REGION"

# Authenticate
gcloud auth configure-docker --quiet

# ---- BACKEND ----
echo ""
echo "📦 Building backend via Cloud Build..."
gcloud builds submit --tag ${BACKEND_IMAGE}:latest ./backend --project ${PROJECT_ID}

echo "☁️  Deploying backend to Cloud Run..."
gcloud run deploy ${BACKEND_SERVICE} \
  --image ${BACKEND_IMAGE}:latest \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --port 8000 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --project ${PROJECT_ID}

BACKEND_URL=$(gcloud run services describe ${BACKEND_SERVICE} \
  --platform managed --region ${REGION} --project ${PROJECT_ID} \
  --format 'value(status.url)')
echo "✅ Backend deployed at: ${BACKEND_URL}"

# ---- FRONTEND ----
echo ""
echo "📦 Building frontend via Cloud Build..."
# Inject backend URL for production build
echo "REACT_APP_API_URL=${BACKEND_URL}" > ./frontend/.env.production

gcloud builds submit --tag ${FRONTEND_IMAGE}:latest ./frontend --project ${PROJECT_ID}

echo "☁️  Deploying frontend to Cloud Run..."
gcloud run deploy ${FRONTEND_SERVICE} \
  --image ${FRONTEND_IMAGE}:latest \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --port 80 \
  --memory 256Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --project ${PROJECT_ID}

FRONTEND_URL=$(gcloud run services describe ${FRONTEND_SERVICE} \
  --platform managed --region ${REGION} --project ${PROJECT_ID} \
  --format 'value(status.url)')

echo ""
echo "🎉 Deployment complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🌐 Frontend:  ${FRONTEND_URL}"
echo "🔧 Backend:   ${BACKEND_URL}"
echo "📖 API Docs:  ${BACKEND_URL}/docs"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
