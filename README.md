# A1Pal - AI Study Companion

*An intelligent study assistant that transforms dense academic content into interactive learning materials*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/timothy-ododo-s-projects/v0-tech-stack-options)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/projects/WyiKWWlb4jh)

## 🎯 Overview

A1Pal is an AI-powered study companion designed to combat student burnout and inefficient studying. It transforms dense text and images into interactive flashcards, quizzes, and summaries using advanced AI technology.

### Key Features

- **📝 Content Processing**: Upload text or images to generate study materials
- **🖼️ OCR Technology**: Extract text from images using AI vision models
- **🧠 AI-Generated Flashcards**: Intelligent flashcard creation with difficulty levels
- **🎯 Interactive Quizzes**: Timed multiple-choice quizzes with instant feedback
- **📊 Progress Tracking**: Monitor study sessions and performance analytics
- **💾 Data Management**: Save, organize, export, and duplicate study sets
- **🔐 Secure Authentication**: User accounts with data protection

## 🚀 Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS v4** - Modern styling with design tokens
- **shadcn/ui** - High-quality component library
- **Radix UI** - Accessible primitives

### Backend
- **Next.js API Routes** - Server-side functionality
- **Supabase** - PostgreSQL database with real-time features
- **Row Level Security** - Data protection and user isolation

### AI Integration
- **GitHub Models** - AI text generation and vision processing
- **GPT-4 Vision** - Image-to-text extraction (OCR)
- **Content Generation** - Intelligent flashcard and quiz creation

### Development & Testing
- **Jest** - Unit and integration testing
- **React Testing Library** - Component testing
- **ESLint & Prettier** - Code quality and formatting

## 📋 Prerequisites

- Node.js 18+ and npm
- GitHub account with Models access
- Supabase account
- Vercel account (for deployment)

## 🛠️ Installation & Setup

### 1. Clone the Repository

\`\`\`bash
git clone https://github.com/darlingtim/A1Pal.git
cd A1Pal
npm install
\`\`\`

### 2. Environment Variables

Create a `.env.local` file in the root directory:

\`\`\`env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback

# AI Integration
GITHUB_TOKEN=your_github_personal_access_token
\`\`\`

### 3. Database Setup

Run the SQL scripts to set up your database:

\`\`\`bash
# Execute in Supabase SQL Editor or via CLI
psql -f scripts/001_create_database_schema.sql
psql -f scripts/002_create_profile_trigger.sql
\`\`\`

### 4. Development Server

\`\`\`bash
npm run dev
\`\`\`

Visit `http://localhost:3000` to see the application.

## 🏗️ Project Structure

\`\`\`
A1Pal/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── protected/         # Protected dashboard
│   ├── study/             # Study interface
│   └── study-sets/        # Study set management
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── ...               # Feature components
├── lib/                  # Utilities and configurations
│   └── supabase/         # Supabase client setup
├── scripts/              # Database scripts
├── tests/                # Test files
└── docs/                 # Additional documentation
\`\`\`

## 🔧 API Documentation

### Authentication Endpoints

All API routes require authentication via Supabase Auth.

### Study Set Management

#### `POST /api/generate-study-set`
Generate flashcards from text content.

**Request Body:**
\`\`\`json
{
  "title": "Study Set Title",
  "description": "Optional description",
  "content": "Text content to process"
}
\`\`\`

**Response:**
\`\`\`json
{
  "studySetId": "uuid",
  "flashcardsCount": 12
}
\`\`\`

#### `POST /api/process-images`
Extract text from uploaded images.

**Request:** FormData with `images` field containing image files.

**Response:**
\`\`\`json
{
  "extractedText": "Extracted text content",
  "processedImages": 2
}
\`\`\`

#### `DELETE /api/study-sets/[id]`
Delete a study set and all associated flashcards.

#### `POST /api/study-sets/[id]/duplicate`
Create a copy of an existing study set.

#### `GET /api/study-sets/[id]/export`
Export study set data as JSON file.

## 🧪 Testing

### Run Tests

\`\`\`bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
\`\`\`

### Test Coverage

- **Components**: Flashcard viewer, quiz mode, study interface
- **API Routes**: Authentication, content processing, CRUD operations
- **Integration**: Database operations, AI API calls

## 🚀 Deployment

### Vercel Deployment

1. **Connect Repository**: Link your GitHub repository to Vercel
2. **Environment Variables**: Add all required environment variables in Vercel dashboard
3. **Deploy**: Automatic deployment on push to main branch

### Database Migration

Ensure your production Supabase instance has the required tables:

\`\`\`bash
# Run migration scripts in production
supabase db push
\`\`\`

## 🔒 Security Features

- **Row Level Security (RLS)**: Database-level data protection
- **Authentication**: Secure user sessions with Supabase Auth
- **Input Validation**: Server-side validation for all API endpoints
- **CORS Protection**: Configured for production domains
- **Rate Limiting**: API endpoint protection (recommended for production)

## 🎨 AI Integration Details

### Content Generation Process

1. **Text Processing**: User input is analyzed for key concepts
2. **Flashcard Generation**: AI creates questions with varying difficulty levels
3. **Quiz Creation**: Multiple choice questions with intelligent distractors
4. **OCR Processing**: Images are processed to extract educational content

### AI Prompts

The system uses carefully crafted prompts to ensure:
- Educational relevance
- Appropriate difficulty progression
- Clear question-answer pairs
- Comprehensive content coverage

## 📊 Performance Considerations

- **Image Processing**: Optimized for educational content (textbooks, notes)
- **Database Queries**: Indexed for fast retrieval
- **Caching**: Client-side caching for study sessions
- **Responsive Design**: Mobile-first approach for studying on any device

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write tests for new features
- Use conventional commit messages
- Ensure accessibility compliance

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Timothy Ododo**
- Email: timothyododo@gmail.com
- GitHub: [@darlingtim](https://github.com/darlingtim)

## 🙏 Acknowledgments

- **Vercel** - Deployment and hosting platform
- **Supabase** - Backend-as-a-Service
- **GitHub Models** - AI integration
- **shadcn/ui** - Component library
- **Academic Community** - Inspiration for educational tools

## 📚 Additional Resources

- [API Documentation](docs/API.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Contributing Guidelines](docs/CONTRIBUTING.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)

---

**Built with ❤️ for students everywhere**
