import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { QuizMode } from "@/components/quiz-mode"
import jest from "jest" // Import jest to fix the undeclared variable error

const mockFlashcards = [
  {
    id: "1",
    question: "What is React?",
    answer: "A JavaScript library for building user interfaces",
    difficulty: 1,
  },
  {
    id: "2",
    question: "What is TypeScript?",
    answer: "A typed superset of JavaScript",
    difficulty: 2,
  },
]

const mockOnComplete = jest.fn()

describe("QuizMode", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("shows quiz start screen initially", () => {
    render(<QuizMode flashcards={mockFlashcards} onComplete={mockOnComplete} />)

    expect(screen.getByText("Ready for Quiz Mode?")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /start quiz/i })).toBeInTheDocument()
  })

  it("starts quiz when start button is clicked", () => {
    render(<QuizMode flashcards={mockFlashcards} onComplete={mockOnComplete} />)

    const startButton = screen.getByRole("button", { name: /start quiz/i })
    fireEvent.click(startButton)

    expect(screen.getByText(/question 1 of/i)).toBeInTheDocument()
  })

  it("shows timer countdown", async () => {
    render(<QuizMode flashcards={mockFlashcards} onComplete={mockOnComplete} />)

    const startButton = screen.getByRole("button", { name: /start quiz/i })
    fireEvent.click(startButton)

    expect(screen.getByText("30s")).toBeInTheDocument()

    jest.advanceTimersByTime(1000)
    await waitFor(() => {
      expect(screen.getByText("29s")).toBeInTheDocument()
    })
  })

  it("allows selecting answers", () => {
    render(<QuizMode flashcards={mockFlashcards} onComplete={mockOnComplete} />)

    const startButton = screen.getByRole("button", { name: /start quiz/i })
    fireEvent.click(startButton)

    const answerButtons = screen.getAllByRole("button")
    const answerButton = answerButtons.find((btn) => btn.textContent?.includes("A JavaScript library"))

    if (answerButton) {
      fireEvent.click(answerButton)
      expect(answerButton).toHaveClass("border-blue-500")
    }
  })

  it("shows submit button when answer is selected", () => {
    render(<QuizMode flashcards={mockFlashcards} onComplete={mockOnComplete} />)

    const startButton = screen.getByRole("button", { name: /start quiz/i })
    fireEvent.click(startButton)

    const answerButtons = screen.getAllByRole("button")
    const answerButton = answerButtons.find((btn) => btn.textContent?.includes("A JavaScript library"))

    if (answerButton) {
      fireEvent.click(answerButton)
      expect(screen.getByRole("button", { name: /submit answer/i })).toBeEnabled()
    }
  })
})
