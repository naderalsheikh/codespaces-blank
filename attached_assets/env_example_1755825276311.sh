# Database
DATABASE_URL="postgresql://username:password@localhost:5432/clm_db"

# JWT Secret
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_REFRESH_SECRET="your-refresh-secret-here"
JWT_EXPIRES_IN="7d"
JWT_REFRESH_EXPIRES_IN="30d"

# Server Configuration
PORT=5000
NODE_ENV="development"
CORS_ORIGIN="http://localhost:3000"

# Email Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
EMAIL_FROM="noreply@yourclm.com"

# AWS S3 Configuration (for file storage)
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
S3_BUCKET_NAME="clm-documents"

# Redis (for caching and sessions)
REDIS_URL="redis://localhost:6379"

# WebSocket Configuration
WEBSOCKET_PORT=5001

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload Configuration
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"

# Encryption
ENCRYPTION_KEY="your-32-character-encryption-key"

# Third-party Integrations
OPENAI_API_KEY="your-openai-api-key"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Monitoring & Logging
LOG_LEVEL="info"
SENTRY_DSN="your-sentry-dsn"

# Application URLs
FRONTEND_URL="http://localhost:3000"
API_BASE_URL="http://localhost:5000/api"