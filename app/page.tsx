import { CitationGenerator } from "@/components/citation-generator"

export default function Home() {
  return (
    <main className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Cite It</h1>
          <p className="mt-1 text-muted-foreground">Paste your sources. Get formatted citations.</p>
        </header>
        <CitationGenerator />
      </div>
    </main>
  )
}
