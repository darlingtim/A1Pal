import { POST } from "@/app/api/generate-study-set/route"
import { createClient } from "@/lib/supabase/server"
import jest from "jest" // Declare the jest variable

// Mock Supabase
jest.mock("@/lib/supabase/server")
const mockCreateClient = createClient as jest.MockedFunction<typeof createClient>

// Mock fetch for GitHub Models API
global.fetch = jest.fn()

describe("/api/generate-study-set", () => {
  const mockUser = { id: "user-123" }
  const mockSupabase = {
    auth: {
      getUser: jest.fn(),
    },
    from: jest.fn(() => ({
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(),
        })),
      })),
    })),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockCreateClient.mockResolvedValue(mockSupabase as any)
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    })
  })

  it("requires authentication", async () => {
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: null },
      error: new Error("Not authenticated"),
    })

    const request = new Request("http://localhost/api/generate-study-set", {
      method: "POST",
      body: JSON.stringify({
        title: "Test Set",
        content: "Test content",
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe("Unauthorized")
  })

  it("validates required fields", async () => {
    const request = new Request("http://localhost/api/generate-study-set", {
      method: "POST",
      body: JSON.stringify({
        title: "Test Set",
        // Missing content
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe("Title and content are required")
  })

  it("generates flashcards successfully", async () => {
    const mockFlashcards = [
      {
        question: "What is React?",
        answer: "A JavaScript library",
        difficulty: 1,
      },
    ]

    // Mock GitHub Models API response
    ;(global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          choices: [
            {
              message: {
                content: JSON.stringify(mockFlashcards),
              },
            },
          ],
        }),
    })

    // Mock Supabase operations
    const mockStudySet = { id: "study-set-123" }
    mockSupabase.from.mockReturnValue({
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() =>
            Promise.resolve({
              data: mockStudySet,
              error: null,
            }),
          ),
        })),
      })),
    })

    const request = new Request("http://localhost/api/generate-study-set", {
      method: "POST",
      body: JSON.stringify({
        title: "Test Set",
        content: "React is a JavaScript library for building user interfaces.",
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.studySetId).toBe("study-set-123")
    expect(data.flashcardsCount).toBe(1)
  })

  it("handles AI API errors", async () => {
    ;(global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      text: () => Promise.resolve("API Error"),
    })

    const request = new Request("http://localhost/api/generate-study-set", {
      method: "POST",
      body: JSON.stringify({
        title: "Test Set",
        content: "Test content",
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe("Failed to generate flashcards")
  })
})
