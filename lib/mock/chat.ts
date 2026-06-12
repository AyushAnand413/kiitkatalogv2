// ── Chat mock data ────────────────────────────────────────────────────────────
// Simulates the RAG chatbot response until POST /api/chat is wired to MongoDB
// vector search + Gemini Flash streaming.

import type { ExamType } from './subjects'

export interface IChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  sources?: ICitedSource[]
  isStreaming?: boolean
}

export interface ICitedSource {
  questionId: string
  body: string
  year: number
  examType: ExamType
}

export interface ISuggestedQuestion {
  id: string
  text: string
}

// ── Suggested starter questions keyed by subject id ───────────────────────────

const DEFAULT_SUGGESTIONS: ISuggestedQuestion[] = [
  { id: 'sq1', text: 'Which topics appear most in MID exams?' },
  { id: 'sq2', text: 'Give me a summary of the most important concepts.' },
  { id: 'sq3', text: 'What are the highest-scoring question patterns?' },
  { id: 'sq4', text: 'Show me frequently repeated questions.' },
]

const SUBJECT_SUGGESTIONS: Record<string, ISuggestedQuestion[]> = {
  's3-1': [
    { id: 'sq1', text: 'Explain the four pillars of OOP with examples.' },
    { id: 'sq2', text: 'Difference between abstract class and interface?' },
    { id: 'sq3', text: 'What is the diamond problem in C++?' },
    { id: 'sq4', text: 'Which OOP topics appear most in END exams?' },
  ],
  's3-5': [
    { id: 'sq1', text: 'Explain 1NF, 2NF, 3NF and BCNF with examples.' },
    { id: 'sq2', text: 'Write a SQL query to find the second highest salary.' },
    { id: 'sq3', text: 'What is the difference between INNER and OUTER JOIN?' },
    { id: 'sq4', text: 'Explain ACID properties of transactions.' },
  ],
  's2-2': [
    { id: 'sq1', text: 'Explain time complexity of sorting algorithms.' },
    { id: 'sq2', text: 'What is the difference between BFS and DFS?' },
    { id: 'sq3', text: 'How does a hash table handle collisions?' },
    { id: 'sq4', text: 'Which data structure topics appear most in MID exams?' },
  ],
  's4-1': [
    { id: 'sq1', text: 'Explain dynamic programming with the knapsack problem.' },
    { id: 'sq2', text: "Prove that P ≠ NP is unsolved and what it means." },
    { id: 'sq3', text: 'Compare Dijkstra and Bellman-Ford algorithms.' },
    { id: 'sq4', text: 'What are greedy algorithms and when do they fail?' },
  ],
}

export function getSuggestedQuestions(subjectId: string): ISuggestedQuestion[] {
  return SUBJECT_SUGGESTIONS[subjectId] ?? DEFAULT_SUGGESTIONS
}

// ── Mock response generator ───────────────────────────────────────────────────
// Returns a response string and cited source list.
// Replace this with the real POST /api/chat streaming call.

const OOP_RESPONSES: Array<{ keywords: string[]; content: string; sources: ICitedSource[] }> = [
  {
    keywords: ['four pillars', 'pillars', 'oop concepts', 'fundamental'],
    content: `The four pillars of OOP are **Encapsulation**, **Abstraction**, **Inheritance**, and **Polymorphism**.

**Encapsulation** bundles data and methods into a single class and restricts direct access using access specifiers (public, private, protected). Example: a \`BankAccount\` class where \`balance\` is private and can only be changed through \`deposit()\` or \`withdraw()\`.

**Abstraction** hides implementation details and exposes only what is necessary. Abstract classes and interfaces achieve this — a \`Shape\` class with a pure virtual \`draw()\` method is a classic example.

**Inheritance** allows a child class to reuse the properties and methods of a parent class. Types include: single, multiple, multilevel, hierarchical, and hybrid. In C++: \`class Dog : public Animal\`.

**Polymorphism** means "many forms." Compile-time polymorphism uses function/operator overloading. Runtime polymorphism uses virtual functions — the correct method is resolved at runtime via the vtable.

This topic appears in **every MID exam** from 2019 to 2024. Always define each pillar + give a C++ or Java code example + summarise in a table.`,
    sources: [
      { questionId: 'q1', body: 'Explain the four pillars of Object-Oriented Programming. Give suitable examples for each pillar in C++ or Java.', year: 2024, examType: 'midsem' },
      { questionId: 'q9', body: 'Describe the concept of encapsulation and data hiding. How do access specifiers enforce encapsulation in C++?', year: 2021, examType: 'midsem' },
    ],
  },
  {
    keywords: ['polymorphism', 'compile time', 'runtime', 'virtual'],
    content: `**Polymorphism** in OOP means a single interface can take many forms.

**Compile-time polymorphism** (static binding) is resolved at compile time through:
- Function overloading: same name, different parameters
- Operator overloading: redefining operators like \`+\`, \`-\` for custom types

**Runtime polymorphism** (dynamic binding) is resolved at runtime through:
- Virtual functions in C++ (\`virtual void draw()\`)
- Method overriding in Java (\`@Override\`)
- The vtable mechanism — each class with a virtual function gets a virtual table of function pointers

**Key difference:** compile-time is faster (no indirection); runtime is more flexible and enables true OOP design patterns like Strategy and Observer.

This distinction has appeared in **5 of the last 6 END papers**. Make sure you write a code example for both types.`,
    sources: [
      { questionId: 'q2', body: 'What is polymorphism? Distinguish between compile-time polymorphism and runtime polymorphism with appropriate examples.', year: 2024, examType: 'endsem' },
      { questionId: 'q10', body: 'What are virtual functions and pure virtual functions? How do they enable runtime polymorphism?', year: 2021, examType: 'endsem' },
    ],
  },
  {
    keywords: ['diamond', 'multiple inheritance', 'virtual inheritance'],
    content: `The **diamond problem** occurs in multiple inheritance when a class inherits from two classes that both inherit from the same base class, creating ambiguity.

\`\`\`
     Animal
    /      \\
  Dog      Cat
    \\      /
     DogCat   ← which Animal::breathe() does DogCat use?
\`\`\`

Without virtual inheritance, \`DogCat\` would contain two copies of \`Animal\`, causing ambiguity.

**Solution — Virtual Inheritance in C++:**
\`\`\`cpp
class Animal { public: void breathe(); };
class Dog : virtual public Animal { };
class Cat : virtual public Animal { };
class DogCat : public Dog, public Cat { };
\`\`\`

With \`virtual\`, only one shared instance of \`Animal\` exists in the hierarchy. The compiler uses a **virtual base pointer** to resolve access.

This has appeared in **3 END exams** since 2021 — always draw the inheritance diagram first.`,
    sources: [
      { questionId: 'q3', body: 'Write a program to demonstrate multiple inheritance in C++. What is the diamond problem and how does virtual inheritance resolve it?', year: 2023, examType: 'endsem' },
    ],
  },
  {
    keywords: ['abstract', 'interface', 'difference', 'when to use'],
    content: `**Abstract class** vs **Interface** — a commonly tested question.

| Feature | Abstract Class | Interface |
|---|---|---|
| Methods | Can have abstract + concrete | Java 8+: can have default methods |
| Variables | Can have instance variables | Only constants (public static final) |
| Constructors | Yes | No |
| Multiple inheritance | Not supported (Java) | Supported |
| Access modifiers | Any | Public by default |

**When to use abstract class:** when subclasses share common state or behaviour (e.g. a \`Vehicle\` base with a \`fuelType\` field).

**When to use interface:** when unrelated classes need to implement the same contract (e.g. \`Serializable\`, \`Comparable\`).

**In C++:** there are no interfaces — a class with all pure virtual functions serves as one.

This exact comparison appeared in **2023 MID** for 6 marks. Answer with the table + one use-case each.`,
    sources: [
      { questionId: 'q4', body: 'Distinguish between abstract class and interface. When would you prefer one over the other? Justify with real-world scenarios.', year: 2023, examType: 'midsem' },
    ],
  },
  {
    keywords: ['most asked', 'important', 'high yield', 'focus', 'frequently', 'repeated', 'common', 'appear', 'mid exam', 'end exam'],
    content: `Based on 5 years of papers (2019–2024), here are the **highest-yield topics** for this subject:

**For MID exams (12 appearances):**
1. Four pillars of OOP with code examples — asked every year
2. Encapsulation + access specifiers
3. Constructors and destructors / copy constructor
4. Exception handling (try-catch-finally)
5. Abstract class vs interface

**For END exams (15 appearances):**
1. Polymorphism — virtual functions and overloading
2. Multiple inheritance + diamond problem
3. Operator overloading
4. Templates and STL containers
5. Friend functions

**Overlap (asked in both):** Inheritance types, this pointer, destructors.

**My recommendation:** Master the 4 pillars thoroughly — it's worth 10–12 marks in MID and is always the first question. Then focus on virtual functions and polymorphism for END.`,
    sources: [
      { questionId: 'q1', body: 'Explain the four pillars of Object-Oriented Programming.', year: 2024, examType: 'midsem' },
      { questionId: 'q2', body: 'What is polymorphism? Distinguish between compile-time and runtime polymorphism.', year: 2024, examType: 'endsem' },
      { questionId: 'q10', body: 'What are virtual functions and pure virtual functions?', year: 2021, examType: 'endsem' },
    ],
  },
]

const FALLBACK_RESPONSE = {
  content: `I searched through the available PYQ data for this subject but couldn't find a precise match for your question.

Here's what I can tell you based on the pattern of questions:

- The most frequently tested areas in this subject are the foundational concepts — make sure those are solid.
- END exams tend to focus on application (write programs, prove statements, compare algorithms), while MID exams focus on definitions and explanations.
- Questions carrying **8–12 marks** are the most important to prepare — they appear in every paper.

Try rephrasing your question or ask about a specific topic like "polymorphism", "normalisation", or "sorting algorithms" for a more targeted answer.`,
  sources: [] as ICitedSource[],
}

export function getMockResponse(message: string, subjectId: string): { content: string; sources: ICitedSource[] } {
  // Only OOP has detailed mock responses for now
  if (subjectId === 's3-1') {
    const lower = message.toLowerCase()
    const match = OOP_RESPONSES.find((r) => r.keywords.some((k) => lower.includes(k)))
    if (match) return { content: match.content, sources: match.sources }
  }
  return FALLBACK_RESPONSE
}
