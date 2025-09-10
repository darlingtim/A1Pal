# A1Pal API Documentation

## Overview

A1Pal provides a RESTful API for managing study sets, processing content, and handling user authentication. All endpoints require authentication unless otherwise specified.

## Authentication

All API requests must include a valid Supabase session. Authentication is handled automatically by the Supabase client in the browser.

### Headers

\`\`\`
Authorization: Bearer <supabase_session_token>
Content-Type: application/json
\`\`\`

## Endpoints

### Study Set Management

#### Create Study Set from Text

**POST** `/api/generate-study-set`

Generate flashcards from text content using AI.

**Request Body:**
\`\`\`json
{
  "title": "Introduction to React",
  "description": "Basic React concepts and hooks",
  "content": "React is a JavaScript library for building user interfaces..."
}
\`\`\`

**Response:**
\`\`\`json
{
  "studySetId": "550e8400-e29b-41d4-a716-446655440000",
  "flashcardsCount": 8
}
\`\`\`

**Error Responses:**
- `400` - Missing required fields
- `401` - Unauthorized
- `500` - AI processing error

#### Process Images (OCR)

**POST** `/api/process-images`

Extract text from uploaded images using AI vision.

**Request:** `multipart/form-data`
- `images`: File[] - Array of image files

**Response:**
\`\`\`json
{
  "extractedText": "Extracted text content from all images...",
  "processedImages": 3
}
\`\`\`

**Supported Formats:** PNG, JPG, JPEG, WebP
**Max File Size:** 10MB per image
**Max Files:** 5 images per request

#### Delete Study Set

**DELETE** `/api/study-sets/[id]`

Delete a study set and all associated flashcards.

**Response:**
\`\`\`json
{
  "success": true
}
\`\`\`

#### Duplicate Study Set

**POST** `/api/study-sets/[id]/duplicate`

Create a copy of an existing study set.

**Response:**
\`\`\`json
{
  "studySetId": "new-study-set-id"
}
\`\`\`

#### Export Study Set

**GET** `/api/study-sets/[id]/export`

Export study set data as downloadable JSON file.

**Response:** File download with JSON data

\`\`\`json
{
  "title": "Study Set Title",
  "description": "Description",
  "created_at": "2024-01-01T00:00:00Z",
  "flashcards": [
    {
      "question": "What is React?",
      "answer": "A JavaScript library",
      "difficulty": 1
    }
  ],
  "exported_at": "2024-01-01T00:00:00Z",
  "exported_by": "A1Pal"
}
\`\`\`

## Data Models

### Study Set

\`\`\`typescript
interface StudySet {
  id: string
  user_id: string
  title: string
  description: string | null
  source_content: string
  created_at: string
  updated_at: string
}
\`\`\`

### Flashcard

\`\`\`typescript
interface Flashcard {
  id: string
  study_set_id: string
  question: string
  answer: string
  difficulty: number // 1=Easy, 2=Medium, 3=Hard
  created_at: string
}
\`\`\`

### Quiz Result

\`\`\`typescript
interface QuizResult {
  id: string
  user_id: string
  study_set_id: string
  score: number
  total_questions: number
  completed_at: string
}
\`\`\`

## Error Handling

All endpoints return consistent error responses:

\`\`\`json
{
  "error": "Error message description",
  "code": "ERROR_CODE",
  "details": "Additional error details"
}
\`\`\`

### Common Error Codes

- `UNAUTHORIZED` - Invalid or missing authentication
- `VALIDATION_ERROR` - Invalid request data
- `NOT_FOUND` - Resource not found
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `AI_PROCESSING_ERROR` - AI service unavailable
- `DATABASE_ERROR` - Database operation failed

## Rate Limits

- **Content Generation**: 10 requests per minute per user
- **Image Processing**: 5 requests per minute per user
- **General API**: 100 requests per minute per user

## AI Processing

### Content Generation

The AI processes text content to create educational flashcards with:

- **Difficulty Levels**: Automatically assigned (1-3)
- **Question Types**: Definitions, explanations, applications
- **Content Coverage**: 8-15 flashcards per study set
- **Quality Control**: Validated JSON output

### Image Processing

OCR capabilities include:

- **Text Extraction**: Handwritten and printed text
- **Educational Focus**: Optimized for academic content
- **Multi-language**: Supports major languages
- **Format Support**: Various image formats and sizes

## SDK Usage Examples

### JavaScript/TypeScript

\`\`\`typescript
// Generate study set
const response = await fetch('/api/generate-study-set', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'My Study Set',
    content: 'Educational content here...'
  })
})

const data = await response.json()
\`\`\`

### Image Processing

\`\`\`typescript
const formData = new FormData()
formData.append('images', imageFile)

const response = await fetch('/api/process-images', {
  method: 'POST',
  body: formData
})

const { extractedText } = await response.json()
\`\`\`

## Webhooks

Currently not supported. Future versions may include webhooks for:

- Study set completion events
- Progress milestones
- Quiz results

## Versioning

Current API version: `v1`

Future versions will be accessible via:
- `/api/v2/generate-study-set`
- Header: `API-Version: v2`

## Support

For API support and questions:
- Email: timothyododo@gmail.com
- GitHub Issues: [A1Pal Repository](https://github.com/darlingtim/A1Pal)
\`\`\`

```json file="" isHidden
