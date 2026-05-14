"use client"

import { use, useState, useCallback, useEffect } from "react"
import Link from "next/link"
import {
  ChevronRight,
  X,
  ThumbsUp,
  FileText,
  Sparkles,
  BookOpen,
  ArrowLeft,
  Filter,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// ── Types ────────────────────────────────────────────────────────────────────

type ExamType = "MID" | "END" | "SUPPLE"

type Question = {
  id: string
  number: number
  body: string
  topics: string[]
  marks: number
  year: number
  examType: ExamType
  upvotes: number
  hasSolution: boolean
}

type SubjectMeta = {
  code: string
  name: string
  semester: number
  totalPapers: number
  totalQuestions: number
  years: string
}

type Solution = {
  questionId: string
  markdown: string
  source: "AI" | "MANUAL"
  verified: boolean
}

// ── Mock data ────────────────────────────────────────────────────────────────

const SUBJECT_META: Record<string, SubjectMeta> = {
  "s3-1": { code: "CS21001", name: "Object Oriented Programming", semester: 3, totalPapers: 32, totalQuestions: 128, years: "2019–2024" },
  "s3-2": { code: "CS21002", name: "Computer Organization & Architecture", semester: 3, totalPapers: 26, totalQuestions: 98, years: "2019–2024" },
  "s3-3": { code: "CS21003", name: "Operating Systems", semester: 3, totalPapers: 29, totalQuestions: 112, years: "2019–2024" },
  "s3-4": { code: "MA21001", name: "Numerical Methods", semester: 3, totalPapers: 24, totalQuestions: 88, years: "2020–2024" },
  "s3-5": { code: "CS21004", name: "Database Management Systems", semester: 3, totalPapers: 35, totalQuestions: 140, years: "2019–2024" },
  "s3-6": { code: "CS21005", name: "Computer Networks", semester: 3, totalPapers: 28, totalQuestions: 106, years: "2019–2024" },
  "s2-2": { code: "CS10002", name: "Data Structures", semester: 2, totalPapers: 34, totalQuestions: 136, years: "2019–2024" },
  "s4-1": { code: "CS21007", name: "Design & Analysis of Algorithms", semester: 4, totalPapers: 33, totalQuestions: 132, years: "2019–2024" },
}

const QUESTIONS: Record<string, Question[]> = {
  "s3-1": [
    { id: "q1", number: 1, body: "Explain the four pillars of Object-Oriented Programming. Give suitable examples for each pillar in C++ or Java.", topics: ["OOP Concepts", "Fundamentals"], marks: 12, year: 2024, examType: "MID", upvotes: 47, hasSolution: true },
    { id: "q2", number: 2, body: "What is polymorphism? Distinguish between compile-time polymorphism and runtime polymorphism with appropriate examples.", topics: ["Polymorphism"], marks: 8, year: 2024, examType: "END", upvotes: 38, hasSolution: true },
    { id: "q3", number: 3, body: "Write a program to demonstrate multiple inheritance in C++. What is the diamond problem and how does virtual inheritance resolve it?", topics: ["Inheritance", "Diamond Problem"], marks: 10, year: 2023, examType: "END", upvotes: 31, hasSolution: true },
    { id: "q4", number: 4, body: "Distinguish between abstract class and interface. When would you prefer one over the other? Justify with real-world scenarios.", topics: ["Abstraction", "Interface"], marks: 6, year: 2023, examType: "MID", upvotes: 22, hasSolution: true },
    { id: "q5", number: 5, body: "Explain exception handling in Java. Write a program illustrating try, catch, finally, throw, and throws with a custom exception class.", topics: ["Exception Handling"], marks: 10, year: 2023, examType: "MID", upvotes: 29, hasSolution: true },
    { id: "q6", number: 6, body: "What are constructors and destructors? Explain copy constructor with an example. What happens when a copy constructor is not defined?", topics: ["Constructors", "Memory Management"], marks: 8, year: 2022, examType: "MID", upvotes: 18, hasSolution: false },
    { id: "q7", number: 7, body: "Explain operator overloading in C++. Write a program to overload '+' operator for a Complex number class.", topics: ["Operator Overloading"], marks: 8, year: 2022, examType: "END", upvotes: 24, hasSolution: true },
    { id: "q8", number: 8, body: "What is the role of 'this' pointer in C++? How is it useful inside member functions? Give an example where it is essential.", topics: ["Pointers", "OOP Concepts"], marks: 6, year: 2022, examType: "END", upvotes: 15, hasSolution: false },
    { id: "q9", number: 9, body: "Describe the concept of encapsulation and data hiding. How do access specifiers (public, private, protected) enforce encapsulation in C++?", topics: ["Encapsulation", "Access Specifiers"], marks: 6, year: 2021, examType: "MID", upvotes: 20, hasSolution: true },
    { id: "q10", number: 10, body: "What are virtual functions and pure virtual functions? How do they enable runtime polymorphism? Illustrate with a class hierarchy.", topics: ["Virtual Functions", "Polymorphism"], marks: 10, year: 2021, examType: "END", upvotes: 35, hasSolution: true },
    { id: "q11", number: 11, body: "Explain friend functions and friend classes. What are the implications of using them on the principle of data hiding?", topics: ["Friend Functions", "Encapsulation"], marks: 6, year: 2020, examType: "MID", upvotes: 12, hasSolution: false },
    { id: "q12", number: 12, body: "Write a program to implement a generic Stack using templates in C++. Show push, pop, and peek operations.", topics: ["Templates", "Generics", "Data Structures"], marks: 10, year: 2019, examType: "END", upvotes: 41, hasSolution: true },
    { id: "q13", number: 13, body: "Compare procedural programming and object-oriented programming. What are the limitations of procedural approach that OOP overcomes?", topics: ["OOP Concepts", "Fundamentals"], marks: 6, year: 2019, examType: "MID", upvotes: 8, hasSolution: false },
    { id: "q14", number: 14, body: "What is garbage collection? How does Java manage memory automatically? Compare it with C++ destructors.", topics: ["Memory Management", "Java"], marks: 8, year: 2024, examType: "SUPPLE", upvotes: 16, hasSolution: true },
    { id: "q15", number: 15, body: "Explain the SOLID principles with examples. How do they guide better OOP design?", topics: ["Design Principles", "OOP Concepts"], marks: 10, year: 2023, examType: "SUPPLE", upvotes: 28, hasSolution: true },
  ],
}

const SOLUTIONS: Record<string, Solution> = {
  q1: {
    questionId: "q1",
    source: "AI",
    verified: true,
    markdown: `## The Four Pillars of OOP

Object-Oriented Programming is built on four fundamental principles:

---

### 1. Encapsulation

Bundling data (attributes) and methods (behaviour) into a single unit (class), and restricting direct access to internal state.

\`\`\`cpp
class BankAccount {
private:
    double balance;   // hidden from outside

public:
    void deposit(double amount) {
        if (amount > 0) balance += amount;
    }
    double getBalance() const { return balance; }
};
\`\`\`

**Key point:** \`balance\` can only be modified through controlled methods — not directly.

---

### 2. Abstraction

Exposing only what is necessary, hiding implementation complexity.

\`\`\`cpp
class Car {
public:
    void start();   // user calls this
    void stop();

private:
    void injectFuel();       // hidden internals
    void fireSparks();
    void rotateCrankshaft();
};
\`\`\`

**Key point:** The driver uses \`start()\` without knowing how the engine works.

---

### 3. Inheritance

A class (child) acquires properties and behaviour of another class (parent), promoting code reuse.

\`\`\`cpp
class Animal {
public:
    void breathe() { cout << "Breathing"; }
};

class Dog : public Animal {   // inherits breathe()
public:
    void bark() { cout << "Woof!"; }
};

Dog d;
d.breathe();   // inherited
d.bark();      // own method
\`\`\`

**Types:** Single, Multiple, Multilevel, Hierarchical, Hybrid.

---

### 4. Polymorphism

The ability of one interface to represent different underlying forms.

**Compile-time (function overloading):**
\`\`\`cpp
void print(int x)    { cout << x; }
void print(double x) { cout << x; }   // same name, different params
\`\`\`

**Runtime (virtual functions):**
\`\`\`cpp
class Shape {
public:
    virtual void draw() { cout << "Shape"; }
};
class Circle : public Shape {
public:
    void draw() override { cout << "Circle"; }
};

Shape* s = new Circle();
s->draw();   // prints "Circle" — decided at runtime
\`\`\`

---

### Summary Table

| Pillar | Core Idea | Mechanism |
|---|---|---|
| Encapsulation | Data hiding | Access specifiers |
| Abstraction | Complexity hiding | Abstract classes / interfaces |
| Inheritance | Code reuse | \`:\` (C++) / \`extends\` (Java) |
| Polymorphism | One interface, many forms | Overloading + virtual functions |`,
  },
  q2: {
    questionId: "q2",
    source: "AI",
    verified: true,
    markdown: `## Polymorphism in OOP

Polymorphism means "many forms" — the same function or operator behaves differently depending on context.

---

### Compile-Time Polymorphism (Static Binding)

Resolved at **compile time**. Achieved via **function overloading** and **operator overloading**.

\`\`\`cpp
// Function overloading
class Math {
public:
    int add(int a, int b)       { return a + b; }
    double add(double a, double b) { return a + b; }
    int add(int a, int b, int c)   { return a + b + c; }
};

Math m;
m.add(1, 2);        // calls int version
m.add(1.5, 2.5);    // calls double version
\`\`\`

**How it works:** The compiler selects the correct function during compilation based on the number and types of arguments.

---

### Runtime Polymorphism (Dynamic Binding)

Resolved at **runtime**. Achieved via **virtual functions** and **pointers/references to base class**.

\`\`\`cpp
class Animal {
public:
    virtual void sound() {
        cout << "Some sound" << endl;
    }
};

class Dog : public Animal {
public:
    void sound() override {
        cout << "Woof!" << endl;
    }
};

class Cat : public Animal {
public:
    void sound() override {
        cout << "Meow!" << endl;
    }
};

Animal* a;

a = new Dog();
a->sound();   // "Woof!" — resolved at runtime

a = new Cat();
a->sound();   // "Meow!" — resolved at runtime
\`\`\`

**How it works:** The vtable (virtual function table) stores function pointers; the correct override is looked up at runtime.

---

### Key Differences

| Aspect | Compile-Time | Runtime |
|---|---|---|
| Binding | Early (compile) | Late (runtime) |
| Mechanism | Overloading | Virtual functions |
| Flexibility | Less | More |
| Performance | Faster | Slight overhead (vtable) |
| Use case | Same operation, different types | Same interface, different classes |`,
  },
}

function getDefaultSolution(q: Question): Solution {
  return {
    questionId: q.id,
    source: "AI",
    verified: false,
    markdown: `## ${q.body}\n\n*Solution for this question is being generated. Check back soon.*\n\n**Topics:** ${q.topics.join(", ")}\n\n**Marks:** ${q.marks}`,
  }
}

// ── Sub-components ───────────────────────────────────────────────────────────

function ExamChip({ type, active, onClick }: { type: ExamType; active: boolean; onClick: () => void }) {
  const color = {
    MID: active ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-100",
    END: active ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground border border-[#c3dfc9] hover:bg-accent/80",
    SUPPLE: active ? "bg-amber-500 text-white" : "bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100",
  }[type]

  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        color
      )}
    >
      {type}
    </button>
  )
}

function ExamBadgeInline({ type }: { type: ExamType }) {
  const styles = {
    MID: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400",
    END: "bg-accent text-accent-foreground border-[#c3dfc9]",
    SUPPLE: "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-500",
  }[type]

  return (
    <span className={cn("rounded border px-1.5 py-px text-[10px] font-medium leading-none", styles)}>
      {type}
    </span>
  )
}

function TopicTag({ label }: { label: string }) {
  return (
    <span className="rounded bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
      {label}
    </span>
  )
}

// ── Solution Panel ───────────────────────────────────────────────────────────

function SolutionPanel({
  question,
  solution,
  upvoted,
  onUpvote,
  onClose,
}: {
  question: Question
  solution: Solution
  upvoted: boolean
  onUpvote: () => void
  onClose: () => void
}) {
  const lines = solution.markdown.split("\n")

  return (
    <div className="flex h-full flex-col border-l border-border bg-background">
      {/* Panel header */}
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex-1 min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <ExamBadgeInline type={question.examType} />
            <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
              {question.year}
            </span>
            <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
              {question.marks}m
            </span>
          </div>
          <p className="line-clamp-3 text-sm font-medium text-foreground leading-snug">
            Q{question.number}. {question.body}
          </p>
        </div>
        <button
          onClick={onClose}
          className="mt-0.5 shrink-0 rounded-md p-1 text-muted-foreground transition-colors duration-75 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" />
          <span className="sr-only">Close solution</span>
        </button>
      </div>

      {/* Source + verified */}
      <div className="flex items-center gap-2 border-b border-border px-5 py-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="size-3 text-primary" />
          <span className="text-xs font-medium text-muted-foreground">
            {solution.source === "AI" ? "AI-generated" : "Manual"}
          </span>
        </div>
        {solution.verified && (
          <>
            <span className="text-muted-foreground/40">·</span>
            <span className="text-xs font-medium text-primary">Verified</span>
          </>
        )}
        <div className="ml-auto">
          <button
            onClick={onUpvote}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              upvoted
                ? "bg-accent text-accent-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
            )}
          >
            <ThumbsUp className={cn("size-3", upvoted && "fill-current text-primary")} />
            <span>{question.upvotes + (upvoted ? 1 : 0)}</span>
          </button>
        </div>
      </div>

      {/* Solution markdown body */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="prose-sm max-w-none space-y-3 text-sm text-foreground">
          {lines.map((line, i) => {
            if (line.startsWith("### ")) return <h3 key={i} className="mt-4 mb-1 text-sm font-semibold text-foreground">{line.slice(4)}</h3>
            if (line.startsWith("## ")) return <h2 key={i} className="mt-5 mb-2 text-base font-bold text-foreground tracking-tight">{line.slice(3)}</h2>
            if (line.startsWith("---")) return <Separator key={i} className="my-3" />
            if (line.startsWith("**") && line.endsWith("**")) return <p key={i} className="text-sm font-semibold text-foreground">{line.slice(2, -2)}</p>
            if (line.startsWith("```")) return null
            if (line.startsWith("| ")) {
              return (
                <div key={i} className="overflow-x-auto">
                  <div className="font-mono text-xs text-muted-foreground bg-muted rounded px-3 py-0.5">{line}</div>
                </div>
              )
            }
            if (line.startsWith("- ") || line.startsWith("* ")) {
              return <p key={i} className="flex gap-2 text-sm text-foreground"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />{line.slice(2)}</p>
            }
            if (line.trim() === "") return <div key={i} className="h-1" />
            // code block content — wrap in mono
            return <p key={i} className="font-mono text-xs text-foreground/80 bg-muted rounded px-3 py-1 whitespace-pre-wrap">{line}</p>
          })}
        </div>
      </div>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function SubjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)

  const meta = SUBJECT_META[id] ?? {
    code: id.toUpperCase(),
    name: "Subject",
    semester: 1,
    totalPapers: 0,
    totalQuestions: 0,
    years: "—",
  }

  const allQuestions = QUESTIONS[id] ?? []

  // ── Filter state ────────────────────────────────────────────────────────
  const allYears = [...new Set(allQuestions.map((q) => q.year))].sort((a, b) => b - a)
  const [activeYears, setActiveYears] = useState<number[]>([])
  const [activeTypes, setActiveTypes] = useState<ExamType[]>([])

  const toggleYear = useCallback((y: number) => {
    setActiveYears((prev) => prev.includes(y) ? prev.filter((x) => x !== y) : [...prev, y])
  }, [])

  const toggleType = useCallback((t: ExamType) => {
    setActiveTypes((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t])
  }, [])

  const filtered = allQuestions.filter((q) => {
    const yearOk = activeYears.length === 0 || activeYears.includes(q.year)
    const typeOk = activeTypes.length === 0 || activeTypes.includes(q.examType)
    return yearOk && typeOk
  })

  // ── Solution panel state ────────────────────────────────────────────────
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [upvoted, setUpvoted] = useState<Set<string>>(new Set())

  const selectedQuestion = filtered.find((q) => q.id === selectedId) ?? null
  const solution = selectedQuestion
    ? (SOLUTIONS[selectedQuestion.id] ?? getDefaultSolution(selectedQuestion))
    : null

  const handleRowClick = useCallback((q: Question) => {
    setSelectedId((prev) => (prev === q.id ? null : q.id))
  }, [])

  const handleClose = useCallback(() => setSelectedId(null), [])

  const handleUpvote = useCallback((qId: string) => {
    setUpvoted((prev) => {
      const next = new Set(prev)
      next.has(qId) ? next.delete(qId) : next.add(qId)
      return next
    })
  }, [])

  // Close panel on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setSelectedId(null) }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [])

  const panelOpen = selectedQuestion !== null
  const activeFilterCount = activeYears.length + activeTypes.length

  return (
    <div className="flex min-h-screen flex-col">

      {/* ── Subject header ─────────────────────────────────────────────── */}
      <div className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-8">
          {/* Breadcrumb */}
          <nav className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link href="/dashboard" className="flex items-center gap-1 hover:text-foreground transition-colors duration-75">
              <ArrowLeft className="size-3" />
              Dashboard
            </Link>
            <ChevronRight className="size-3" />
            <span className="font-medium text-foreground">{meta.name}</span>
          </nav>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="font-mono text-xs font-medium text-muted-foreground">{meta.code}</span>
                <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                  Sem {meta.semester}
                </span>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">{meta.name}</h1>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {[
                { icon: FileText, value: meta.totalPapers, label: "papers" },
                { icon: BookOpen, value: meta.totalQuestions, label: "questions" },
                { icon: Sparkles, value: SOLUTIONS ? Object.keys(SOLUTIONS).length : 0, label: "solutions" },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-1.5 text-muted-foreground">
                  <Icon className="size-3.5 text-primary" />
                  <span className="text-sm font-semibold text-foreground">{value}</span>
                  <span className="text-xs">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Filter bar ─────────────────────────────────────────────────── */}
      <div className="sticky top-14 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Filter className="size-3" />
            Filter
          </div>
          <Separator orientation="vertical" className="h-4" />

          {/* Exam type chips */}
          <div className="flex items-center gap-1.5">
            {(["MID", "END", "SUPPLE"] as ExamType[]).map((t) => (
              <ExamChip
                key={t}
                type={t}
                active={activeTypes.includes(t)}
                onClick={() => toggleType(t)}
              />
            ))}
          </div>

          <Separator orientation="vertical" className="h-4" />

          {/* Year chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {allYears.map((y) => (
              <button
                key={y}
                onClick={() => toggleYear(y)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  activeYears.includes(y)
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                )}
              >
                {y}
              </button>
            ))}
          </div>

          {/* Clear filters */}
          {activeFilterCount > 0 && (
            <>
              <Separator orientation="vertical" className="h-4" />
              <button
                onClick={() => { setActiveYears([]); setActiveTypes([]) }}
                className="text-xs font-medium text-primary hover:underline transition-colors duration-75"
              >
                Clear ({activeFilterCount})
              </button>
            </>
          )}

          <div className="ml-auto text-xs text-muted-foreground">
            {filtered.length} of {allQuestions.length} questions
          </div>
        </div>
      </div>

      {/* ── Main content ───────────────────────────────────────────────── */}
      <div className="flex flex-1">

        {/* PYQ table */}
        <div className={cn(
          "flex-1 overflow-x-auto transition-all duration-100",
          panelOpen ? "hidden lg:block lg:w-[58%] lg:flex-none" : "w-full"
        )}>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="w-10 px-4 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Q
                </th>
                <th className="px-4 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Question
                </th>
                <th className="hidden w-40 px-4 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground md:table-cell">
                  Topics
                </th>
                <th className="w-14 px-3 py-2.5 text-center font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Year
                </th>
                <th className="w-16 px-3 py-2.5 text-center font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Type
                </th>
                <th className="w-12 px-3 py-2.5 text-center font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Marks
                </th>
                <th className="w-16 px-3 py-2.5 text-center font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  ↑
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((q) => {
                const isSelected = selectedId === q.id
                return (
                  <tr
                    key={q.id}
                    onClick={() => handleRowClick(q)}
                    className={cn(
                      "cursor-pointer transition-colors duration-75",
                      isSelected
                        ? "border-l-2 border-l-primary bg-accent"
                        : "hover:bg-muted/30"
                    )}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {q.number}
                    </td>
                    <td className="px-4 py-3">
                      <p className="line-clamp-2 text-sm text-foreground leading-snug">
                        {q.body}
                      </p>
                      {q.hasSolution && (
                        <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-primary">
                          <Sparkles className="size-2.5" />
                          Solution available
                        </span>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {q.topics.slice(0, 2).map((t) => (
                          <TopicTag key={t} label={t} />
                        ))}
                        {q.topics.length > 2 && (
                          <span className="text-[10px] text-muted-foreground">+{q.topics.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-xs text-muted-foreground">
                      {q.year}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <ExamBadgeInline type={q.examType} />
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-xs font-medium text-foreground">
                      {q.marks}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleUpvote(q.id) }}
                        className={cn(
                          "flex items-center justify-center gap-1 mx-auto rounded-md px-1.5 py-0.5 text-xs font-medium transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          upvoted.has(q.id)
                            ? "text-primary"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <ThumbsUp className={cn("size-3", upvoted.has(q.id) && "fill-current")} />
                        <span>{q.upvotes + (upvoted.has(q.id) ? 1 : 0)}</span>
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Empty state */}
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <BookOpen className="mb-3 size-8 text-muted-foreground/40" />
              <p className="text-sm font-medium text-muted-foreground">No questions match your filters</p>
              <button
                onClick={() => { setActiveYears([]); setActiveTypes([]) }}
                className="mt-2 text-xs font-medium text-primary hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Solution panel — desktop: side-by-side; mobile: full-screen */}
        {panelOpen && selectedQuestion && solution && (
          <div className="w-full lg:w-[42%] lg:flex-none">
            <div className="sticky top-[105px] h-[calc(100vh-105px)] overflow-hidden">
              <SolutionPanel
                question={selectedQuestion}
                solution={solution}
                upvoted={upvoted.has(selectedQuestion.id)}
                onUpvote={() => handleUpvote(selectedQuestion.id)}
                onClose={handleClose}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
