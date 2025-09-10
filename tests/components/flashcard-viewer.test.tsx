import { render, screen, fireEvent } from "@testing-library/react"
import { FlashcardViewer } from "@/components/flashcard-viewer"
import jest from "jest" // Import jest to declare the variable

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

const mockProps = {
  flashcards: mockFlashcards,
  currentIndex: 0,
  onIndexChange: jest.fn(),
  onCardStudied: jest.fn(),
  studiedCards: new Set<string>(),
}

describe("FlashcardViewer", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("renders the current flashcard question", () => {
    render(<FlashcardViewer {...mockProps} />)

    expect(screen.getByText("What is React?")).toBeInTheDocument()
    expect(screen.getByText("Question")).toBeInTheDocument()
  })

  it("flips card when clicked", () => {
    render(<FlashcardViewer {...mockProps} />)

    const card = screen.getByRole("button", { name: /click to reveal answer/i })
    fireEvent.click(card)

    expect(screen.getByText("A JavaScript library for building user interfaces")).toBeInTheDocument()
    expect(screen.getByText("Answer")).toBeInTheDocument()
  })

  it("calls onCardStudied when card is flipped for first time", () => {
    render(<FlashcardViewer {...mockProps} />)

    const card = screen.getByRole("button", { name: /click to reveal answer/i })
    fireEvent.click(card)

    expect(mockProps.onCardStudied).toHaveBeenCalledWith("1")
  })

  it("navigates to next card", () => {
    render(<FlashcardViewer {...mockProps} />)

    const nextButton = screen.getByRole("button", { name: /next/i })
    fireEvent.click(nextButton)

    expect(mockProps.onIndexChange).toHaveBeenCalledWith(1)
  })

  it("disables previous button on first card", () => {
    render(<FlashcardViewer {...mockProps} />)

    const prevButton = screen.getByRole("button", { name: /previous/i })
    expect(prevButton).toBeDisabled()
  })

  it("disables next button on last card", () => {
    const props = { ...mockProps, currentIndex: 1 }
    render(<FlashcardViewer {...props} />)

    const nextButton = screen.getByRole("button", { name: /next/i })
    expect(nextButton).toBeDisabled()
  })

  it("shows difficulty badge", () => {
    render(<FlashcardViewer {...mockProps} />)

    expect(screen.getByText("Easy")).toBeInTheDocument()
  })

  it("shows studied indicator for studied cards", () => {
    const props = { ...mockProps, studiedCards: new Set(["1"]) }
    render(<FlashcardViewer {...props} />)

    expect(screen.getByText("Studied")).toBeInTheDocument()
  })
})
