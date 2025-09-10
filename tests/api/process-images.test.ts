import { POST } from "@/app/api/process-images/route"
import { createClient } from "@/lib/supabase/server"
import jest from "jest"

jest.mock("@/lib/supabase/server")
const mockCreateClient = createClient as jest.MockedFunction<typeof createClient>

global.fetch = jest.fn()

describe("/api/process-images", () => {
  const mockUser = { id: "user-123" }
  const mockSupabase = {
    auth: {
      getUser: jest.fn(),
    },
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

    const formData = new FormData()
    const request = new Request("http://localhost/api/process-images", {
      method: "POST",
      body: formData,
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe("Unauthorized")
  })

  it("requires images", async () => {
    const formData = new FormData()
    const request = new Request("http://localhost/api/process-images", {
      method: "POST",
      body: formData,
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe("No images provided")
  })

  it("processes images successfully", async () => {
    // Mock GitHub Models API response
    ;(global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          choices: [
            {
              message: {
                content: "Extracted text from image",
              },
            },
          ],
        }),
    })

    const formData = new FormData()
    const mockFile = new File(["test"], "test.png", { type: "image/png" })
    formData.append("images", mockFile)

    const request = new Request("http://localhost/api/process-images", {
      method: "POST",
      body: formData,
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.extractedText).toBe("Extracted text from image")
    expect(data.processedImages).toBe(1)
  })

  it("handles OCR API errors gracefully", async () => {
    ;(global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      text: () => Promise.resolve("API Error"),
    })

    const formData = new FormData()
    const mockFile = new File(["test"], "test.png", { type: "image/png" })
    formData.append("images", mockFile)

    const request = new Request("http://localhost/api/process-images", {
      method: "POST",
      body: formData,
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe("No text could be extracted from the images")
  })
})
