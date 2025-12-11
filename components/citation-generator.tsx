"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Copy, Check, Trash2, GripVertical, Settings, Pencil } from "lucide-react"

type CitationStyle = "apa" | "mla" | "chicago" | "harvard" | "custom"

interface ParsedSource {
  id: string
  raw: string
  citation: string
}

interface CustomStyle {
  id: string
  name: string
  template: string
}

export function CitationGenerator() {
  const [input, setInput] = useState("")
  const [style, setStyle] = useState<CitationStyle>("apa")
  const [citations, setCitations] = useState<ParsedSource[]>([])
  const [copied, setCopied] = useState(false)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  const [customStyles, setCustomStyles] = useState<CustomStyle[]>([])
  const [showStyleManager, setShowStyleManager] = useState(false)
  const [editingStyle, setEditingStyle] = useState<CustomStyle | null>(null)
  const [newStyleName, setNewStyleName] = useState("")
  const [newStyleTemplate, setNewStyleTemplate] = useState("")

  const generateCitations = () => {
    if (!input.trim()) return

    const sources = input
      .split("\n")
      .map((s) => s.trim())
      .filter((s) => s.length > 0)

    const parsed: ParsedSource[] = sources.map((source, index) => ({
      id: `${Date.now()}-${index}`,
      raw: source,
      citation: formatCitation(source, style),
    }))

    setCitations(parsed)
  }

  const formatCitation = (source: string, style: CitationStyle): string => {
    const urlMatch = source.match(/https?:\/\/[^\s]+/)
    const dateMatch = source.match(/\b(19|20)\d{2}\b/)
    const authorMatch = source.match(/^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i)

    const url = urlMatch ? urlMatch[0] : null
    const year = dateMatch ? dateMatch[0] : new Date().getFullYear().toString()
    const author = authorMatch ? authorMatch[1] : "Unknown Author"
    const title =
      source
        .replace(url || "", "")
        .replace(year, "")
        .replace(author, "")
        .trim()
        .replace(/^[\s,.\-:]+|[\s,.\-:]+$/g, "") || "Untitled"

    if (style.startsWith("custom-")) {
      const customStyle = customStyles.find((cs) => `custom-${cs.id}` === style)
      if (customStyle) {
        return customStyle.template
          .replace("{author}", author)
          .replace("{year}", year)
          .replace("{title}", title)
          .replace("{url}", url || "")
      }
    }

    switch (style) {
      case "apa":
        return `${author}. (${year}). ${title}.${url ? ` Retrieved from ${url}` : ""}`
      case "mla":
        return `${author}. "${title}." ${year}.${url ? ` Web. ${url}` : ""}`
      case "chicago":
        return `${author}. "${title}." ${year}.${url ? ` ${url}.` : ""}`
      case "harvard":
        return `${author} (${year}) '${title}'${url ? `, Available at: ${url}` : ""}.`
      default:
        return source
    }
  }

  const copyAll = async () => {
    const text = citations.map((c) => c.citation).join("\n\n")
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const removeCitation = (id: string) => {
    setCitations(citations.filter((c) => c.id !== id))
  }

  const clearAll = () => {
    setCitations([])
    setInput("")
  }

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    const newCitations = [...citations]
    const [dragged] = newCitations.splice(draggedIndex, 1)
    newCitations.splice(index, 0, dragged)
    setCitations(newCitations)
    setDraggedIndex(index)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  const saveStyle = () => {
    if (!newStyleName.trim() || !newStyleTemplate.trim()) return

    if (editingStyle) {
      setCustomStyles(
        customStyles.map((cs) =>
          cs.id === editingStyle.id ? { ...cs, name: newStyleName.trim(), template: newStyleTemplate.trim() } : cs,
        ),
      )
    } else {
      const newStyle: CustomStyle = {
        id: Date.now().toString(),
        name: newStyleName.trim(),
        template: newStyleTemplate.trim(),
      }
      setCustomStyles([...customStyles, newStyle])
      setStyle(`custom-${newStyle.id}` as CitationStyle)
    }

    resetForm()
  }

  const startEditing = (cs: CustomStyle) => {
    setEditingStyle(cs)
    setNewStyleName(cs.name)
    setNewStyleTemplate(cs.template)
  }

  const deleteStyle = (id: string) => {
    setCustomStyles(customStyles.filter((cs) => cs.id !== id))
    if (style === `custom-${id}`) {
      setStyle("apa")
    }
    if (editingStyle?.id === id) {
      resetForm()
    }
  }

  const resetForm = () => {
    setEditingStyle(null)
    setNewStyleName("")
    setNewStyleTemplate("")
  }

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-3">
        <Label htmlFor="sources" className="text-sm font-medium">
          Paste your sources (one per line)
        </Label>
        <Textarea
          id="sources"
          placeholder="John Smith, The Art of Writing, 2023, https://example.com/article
Jane Doe 2022 Machine Learning Fundamentals https://ml-basics.org
..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="min-h-[160px] border-2 border-border bg-card font-mono text-sm shadow-sm"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-2">
          <Label htmlFor="style" className="text-sm font-medium">
            Style
          </Label>
          <Select value={style} onValueChange={(v) => setStyle(v as CitationStyle)}>
            <SelectTrigger id="style" className="w-[160px] border-2 border-border bg-card shadow-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="apa">APA</SelectItem>
              <SelectItem value="mla">MLA</SelectItem>
              <SelectItem value="chicago">Chicago</SelectItem>
              <SelectItem value="harvard">Harvard</SelectItem>
              {customStyles.map((cs) => (
                <SelectItem key={cs.id} value={`custom-${cs.id}`}>
                  {cs.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={generateCitations}
          className="border-2 border-border bg-primary text-primary-foreground shadow-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
        >
          Generate
        </Button>

        {citations.length > 0 && (
          <Button
            variant="outline"
            onClick={clearAll}
            className="border-2 border-border bg-card shadow-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
          >
            Clear All
          </Button>
        )}

        <Button
          variant="outline"
          onClick={() => setShowStyleManager(!showStyleManager)}
          className="ml-auto border-2 border-border bg-card shadow-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
        >
          <Settings className="mr-1.5 h-4 w-4" />
          Manage Styles
        </Button>
      </div>

      {showStyleManager && (
        <div className="border-2 border-border bg-muted/30 p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Custom Styles</p>
            <Button variant="ghost" size="sm" onClick={() => setShowStyleManager(false)} className="h-6 px-2 text-xs">
              Close
            </Button>
          </div>

          {customStyles.length > 0 && (
            <ul className="space-y-2">
              {customStyles.map((cs) => (
                <li
                  key={cs.id}
                  className={`flex items-center gap-2 border-2 border-border bg-card p-2 text-sm ${
                    editingStyle?.id === cs.id ? "ring-2 ring-primary" : ""
                  }`}
                >
                  <span className="flex-1 font-medium">{cs.name}</span>
                  <button
                    onClick={() => startEditing(cs)}
                    className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Edit style"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deleteStyle(cs.id)}
                    className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                    aria-label="Delete style"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-3 pt-2 border-t border-border">
            <p className="text-xs font-medium text-muted-foreground">
              {editingStyle ? `Editing: ${editingStyle.name}` : "Add New Style"}
            </p>
            <Input
              placeholder="Style name (e.g., My Format)"
              value={newStyleName}
              onChange={(e) => setNewStyleName(e.target.value)}
              className="border-2 border-border bg-card shadow-sm"
            />
            <Textarea
              placeholder="Template using {author}, {year}, {title}, {url}
Example: {author} ({year}). {title}. {url}"
              value={newStyleTemplate}
              onChange={(e) => setNewStyleTemplate(e.target.value)}
              className="min-h-[80px] border-2 border-border bg-card font-mono text-sm shadow-sm"
            />
            <div className="flex gap-2">
              <Button
                onClick={saveStyle}
                size="sm"
                className="border-2 border-border bg-primary text-primary-foreground shadow-sm hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
              >
                {editingStyle ? "Update Style" : "Add Style"}
              </Button>
              {editingStyle && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetForm}
                  className="border-2 border-border bg-card shadow-sm hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Output Section */}
      {citations.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Formatted Citations ({citations.length})</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={copyAll}
              className="border-2 border-border bg-card shadow-sm hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
            >
              {copied ? (
                <>
                  <Check className="mr-1.5 h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                  Copy All
                </>
              )}
            </Button>
          </div>

          <ul className="space-y-2">
            {citations.map((citation, index) => (
              <li
                key={citation.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`group flex items-start gap-3 border-2 border-border bg-card p-3 shadow-sm transition-all ${
                  draggedIndex === index ? "opacity-50" : ""
                }`}
              >
                <button
                  className="shrink-0 cursor-grab p-1 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100 active:cursor-grabbing"
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="h-4 w-4" />
                </button>
                <p className="flex-1 font-serif text-sm leading-relaxed text-card-foreground">{citation.citation}</p>
                <button
                  onClick={() => removeCitation(citation.id)}
                  className="shrink-0 p-1 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                  aria-label="Remove citation"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
