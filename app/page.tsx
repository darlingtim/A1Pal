import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Brain, FileText, ImageIcon, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-8 w-8 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-900">A1Pal</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold text-gray-900 mb-6 text-balance">Transform Your Study Materials with AI</h2>
          <p className="text-xl text-gray-600 mb-8 text-pretty">
            Turn dense textbooks, lecture notes, and images into interactive flashcards and quizzes. Study smarter, not
            harder with your AI-powered learning companion.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/sign-up">
              <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700">
                Start Learning Free
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline">
                See How It Works
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">Powerful AI Features</h3>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            A1Pal uses advanced AI to transform any content into personalized study materials
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <FileText className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
              <CardTitle>Text Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Paste or upload text content and instantly generate comprehensive flashcards and study materials.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <ImageIcon className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
              <CardTitle>Image to Text</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Upload photos of textbook pages, whiteboards, or handwritten notes. AI extracts and processes the text.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <Brain className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
              <CardTitle>Smart Flashcards</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                AI generates intelligent questions and answers, creating effective flashcards for optimal learning.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <Zap className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
              <CardTitle>Interactive Quizzes</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Test your knowledge with AI-generated quizzes and track your progress over time.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-indigo-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4">Ready to Transform Your Learning?</h3>
          <p className="text-xl mb-8 text-indigo-100">
            Join thousands of students who are studying more effectively with A1Pal
          </p>
          <Link href="/auth/sign-up">
            <Button size="lg" variant="secondary">
              Get Started Now - It's Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Brain className="h-6 w-6" />
            <span className="text-lg font-semibold">A1Pal</span>
          </div>
          <p className="text-gray-400">AI-powered study companion for smarter learning</p>
        </div>
      </footer>
    </div>
  )
}
