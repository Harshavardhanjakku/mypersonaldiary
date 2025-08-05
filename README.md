# Personal Diary Web App

A full-stack personal diary application with secure authentication, image upload, and beautiful flashcard UI.

## 🚀 Features

- **🔐 Secure Authentication**: Keycloak integration with JWT tokens
- **📝 Diary Entries**: Create, read, update, and delete personal entries
- **🖼️ Image Upload**: Drag & drop image upload with GridFS storage
- **🎨 Emotion Tags**: Color-coded emotion tagging system
- **🃏 Flashcard UI**: Beautiful sliding interface with Swiper.js
- **🔍 Search & Filter**: Full-text search and emotion-based filtering
- **📊 Dashboard**: Statistics and overview of your entries
- **📱 Responsive Design**: Works on desktop and mobile devices
- **🐳 Docker Ready**: Complete containerized deployment

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, Tailwind CSS
- **Backend**: Next.js API Routes, MongoDB, GridFS
- **Authentication**: Keycloak, JWT tokens
- **UI Components**: Swiper.js, React Hot Toast
- **State Management**: Zustand
- **File Upload**: Multer, React Dropzone
- **Deployment**: Docker, Docker Compose

## 📋 Prerequisites

- Node.js 18+ 
- Docker and Docker Compose
- MongoDB (if running locally)
- Keycloak server (if running locally)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd personal-diary-app
```

### 2. Environment Setup

Copy the environment example file and configure it:

```bash
cp env.example .env.local
```

Update the `.env.local` file with your configuration:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/personal-diary
MONGODB_DB=personal-diary

# Keycloak Configuration
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=diary-realm
KEYCLOAK_CLIENT_ID=diary-client
KEYCLOAK_CLIENT_SECRET=your-client-secret

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# App Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-change-in-production

# File Upload Configuration
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/webp

# Session Configuration
SESSION_SECRET=your-session-secret-change-in-production
SESSION_MAX_AGE=86400
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Development Mode

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production with Docker

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

## 🔧 Keycloak Setup

### 1. Access Keycloak Admin Console

Navigate to [http://localhost:8080](http://localhost:8080) and login with:
- Username: `admin`
- Password: `admin`

### 2. Create a New Realm

1. Click on the dropdown in the top-left corner
2. Select "Create Realm"
3. Name it `diary-realm`

### 3. Create a Client

1. Go to "Clients" in the left sidebar
2. Click "Create"
3. Configure the client:
   - Client ID: `diary-client`
   - Client Protocol: `openid-connect`
   - Root URL: `http://localhost:3000`

### 4. Configure Client Settings

1. Go to the "Settings" tab
2. Set Valid Redirect URIs: `http://localhost:3000/*`
3. Set Web Origins: `http://localhost:3000`
4. Save the configuration

### 5. Create a User

1. Go to "Users" in the left sidebar
2. Click "Add User"
3. Fill in the required fields and save
4. Go to the "Credentials" tab and set a password

## 📁 Project Structure

```
personal-diary-app/
├── components/           # React components
│   ├── EntryForm.js     # Entry creation/editing form
│   ├── Flashcard.js     # Flashcard UI component
│   └── ImageUploader.js # Image upload component
├── lib/                 # Utility libraries
│   ├── keycloak.js      # Keycloak configuration
│   ├── mongodb.js       # MongoDB connection
│   └── store.js         # Zustand state management
├── pages/               # Next.js pages
│   ├── api/             # API routes
│   │   ├── auth/        # Authentication endpoints
│   │   ├── entries/     # Diary entries CRUD
│   │   ├── upload.js    # Image upload
│   │   └── search.js    # Search functionality
│   ├── entries/         # Entry pages
│   ├── dashboard.js     # Dashboard page
│   ├── login.js         # Login page
│   └── profile.js       # Profile page
├── styles/              # Global styles
├── Dockerfile           # Docker configuration
├── docker-compose.yml   # Docker services
└── README.md           # This file
```

## 🔐 Security Features

- **JWT Tokens**: Secure token-based authentication
- **HTTP-Only Cookies**: Secure cookie storage
- **Session Management**: Automatic session cleanup
- **Input Validation**: Server-side validation for all inputs
- **File Upload Security**: Type and size validation
- **CORS Protection**: Configured CORS headers
- **MongoDB Security**: Role-based access control

## 🎨 Emotion Tags

The app supports four emotion categories with color coding:

- 🟨 **Happy** (Yellow): Joyful and positive entries
- 🟥 **Emotional** (Red): Deep emotional experiences
- 🟦 **Calm** (Blue): Peaceful and reflective moments
- 🟩 **Motivational** (Green): Inspiring and goal-oriented content

## 📱 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Entries
- `GET /api/entries` - List entries with pagination
- `POST /api/entries` - Create new entry
- `GET /api/entries/[id]` - Get specific entry
- `PUT /api/entries/[id]` - Update entry
- `DELETE /api/entries/[id]` - Delete entry

### Images
- `POST /api/upload` - Upload image
- `GET /api/image/[id]` - Retrieve image

### Search
- `GET /api/search` - Full-text search with filters

## 🐳 Docker Deployment

The application is fully containerized with the following services:

- **app**: Next.js application
- **mongo**: MongoDB database
- **keycloak**: Authentication server
- **postgres**: PostgreSQL for Keycloak
- **redis**: Session storage (optional)

### Production Deployment

1. Update environment variables in `docker-compose.yml`
2. Set secure passwords and secrets
3. Configure SSL certificates
4. Set up proper networking and firewall rules

```bash
# Production deployment
docker-compose -f docker-compose.yml up -d

# View logs
docker-compose logs -f

# Scale services
docker-compose up -d --scale app=3
```

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Code Style

The project uses:
- ESLint for code linting
- Prettier for code formatting
- TypeScript for type safety (optional)

### Testing

```bash
# Run tests (when implemented)
npm test

# Run tests in watch mode
npm run test:watch
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## 🔄 Updates

Stay updated with the latest changes:
- Watch the repository
- Check the releases page
- Follow the changelog

---

**Happy Diary Writing! 📖✨** 