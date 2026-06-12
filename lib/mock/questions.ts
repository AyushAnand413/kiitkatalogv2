// ── Question & solution mock data ─────────────────────────────────────────────
// Placeholder until GET /api/subjects/:id/papers and POST /api/chat are wired.

import type { ExamType } from './subjects'

export interface IQuestion {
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

export interface ISolution {
  questionId: string
  markdown: string
  source: 'AI' | 'MANUAL'
  verified: boolean
}

// ── Questions keyed by subject id ─────────────────────────────────────────────

export const MOCK_QUESTIONS: Record<string, IQuestion[]> = {
  's3-1': [
    { id: 'q1',  number: 1,  body: 'Explain the four pillars of Object-Oriented Programming. Give suitable examples for each pillar in C++ or Java.',                                              topics: ['OOP Concepts', 'Fundamentals'],              marks: 12, year: 2024, examType: 'midsem',   upvotes: 47, hasSolution: true  },
    { id: 'q2',  number: 2,  body: 'What is polymorphism? Distinguish between compile-time polymorphism and runtime polymorphism with appropriate examples.',                                     topics: ['Polymorphism'],                              marks: 8,  year: 2024, examType: 'endsem',   upvotes: 38, hasSolution: true  },
    { id: 'q3',  number: 3,  body: 'Write a program to demonstrate multiple inheritance in C++. What is the diamond problem and how does virtual inheritance resolve it?',                        topics: ['Inheritance', 'Diamond Problem'],            marks: 10, year: 2023, examType: 'endsem',   upvotes: 31, hasSolution: true  },
    { id: 'q4',  number: 4,  body: 'Distinguish between abstract class and interface. When would you prefer one over the other? Justify with real-world scenarios.',                             topics: ['Abstraction', 'Interface'],                  marks: 6,  year: 2023, examType: 'midsem',   upvotes: 22, hasSolution: true  },
    { id: 'q5',  number: 5,  body: 'Explain exception handling in Java. Write a program illustrating try, catch, finally, throw, and throws with a custom exception class.',                     topics: ['Exception Handling'],                        marks: 10, year: 2023, examType: 'midsem',   upvotes: 29, hasSolution: true  },
    { id: 'q6',  number: 6,  body: 'What are constructors and destructors? Explain copy constructor with an example. What happens when a copy constructor is not defined?',                      topics: ['Constructors', 'Memory Management'],        marks: 8,  year: 2022, examType: 'midsem',   upvotes: 18, hasSolution: false },
    { id: 'q7',  number: 7,  body: 'Explain operator overloading in C++. Write a program to overload the \'+\' operator for a Complex number class.',                                           topics: ['Operator Overloading'],                      marks: 8,  year: 2022, examType: 'endsem',   upvotes: 24, hasSolution: true  },
    { id: 'q8',  number: 8,  body: 'What is the role of \'this\' pointer in C++? How is it useful inside member functions? Give an example where it is essential.',                             topics: ['Pointers', 'OOP Concepts'],                  marks: 6,  year: 2022, examType: 'endsem',   upvotes: 15, hasSolution: false },
    { id: 'q9',  number: 9,  body: 'Describe the concept of encapsulation and data hiding. How do access specifiers (public, private, protected) enforce encapsulation in C++?',                 topics: ['Encapsulation', 'Access Specifiers'],        marks: 6,  year: 2021, examType: 'midsem',   upvotes: 20, hasSolution: true  },
    { id: 'q10', number: 10, body: 'What are virtual functions and pure virtual functions? How do they enable runtime polymorphism? Illustrate with a class hierarchy.',                         topics: ['Virtual Functions', 'Polymorphism'],        marks: 10, year: 2021, examType: 'endsem',   upvotes: 35, hasSolution: true  },
    { id: 'q11', number: 11, body: 'Explain friend functions and friend classes. What are the implications of using them on the principle of data hiding?',                                       topics: ['Friend Functions', 'Encapsulation'],        marks: 6,  year: 2020, examType: 'midsem',   upvotes: 12, hasSolution: false },
    { id: 'q12', number: 12, body: 'Write a program to implement a generic Stack using templates in C++. Show push, pop, and peek operations.',                                                   topics: ['Templates', 'Generics', 'Data Structures'], marks: 10, year: 2019, examType: 'endsem',   upvotes: 41, hasSolution: true  },
    { id: 'q13', number: 13, body: 'Compare procedural programming and object-oriented programming. What are the limitations of procedural approach that OOP overcomes?',                        topics: ['OOP Concepts', 'Fundamentals'],              marks: 6,  year: 2019, examType: 'midsem',   upvotes: 8,  hasSolution: false },
    { id: 'q14', number: 14, body: 'What is garbage collection? How does Java manage memory automatically? Compare it with C++ destructors.',                                                    topics: ['Memory Management', 'Java'],                marks: 8,  year: 2024, examType: 'supplementary', upvotes: 16, hasSolution: true  },
    { id: 'q15', number: 15, body: 'Explain the SOLID principles with examples. How do they guide better OOP design?',                                                                           topics: ['Design Principles', 'OOP Concepts'],        marks: 10, year: 2023, examType: 'supplementary', upvotes: 28, hasSolution: true  },
  ],
}

// ── Solutions keyed by question id ────────────────────────────────────────────

export const MOCK_SOLUTIONS: Record<string, ISolution> = {
  q1: {
    questionId: 'q1',
    source: 'AI',
    verified: true,
    markdown: `## The Four Pillars of OOP

Object-Oriented Programming is built on four fundamental principles:

---

### 1. Encapsulation

Bundling data (attributes) and methods (behaviour) into a single unit (class), and restricting direct access to internal state.

\`\`\`cpp
class BankAccount {
private:
    double balance;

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
    void start();
    void stop();

private:
    void injectFuel();
    void fireSparks();
    void rotateCrankshaft();
};
\`\`\`

---

### 3. Inheritance

A class (child) acquires properties and behaviour of another class (parent), promoting code reuse.

\`\`\`cpp
class Animal {
public:
    void breathe() { cout << "Breathing"; }
};

class Dog : public Animal {
public:
    void bark() { cout << "Woof!"; }
};
\`\`\`

**Types:** Single, Multiple, Multilevel, Hierarchical, Hybrid.

---

### 4. Polymorphism

**Compile-time (overloading):**
\`\`\`cpp
void print(int x)    { cout << x; }
void print(double x) { cout << x; }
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
s->draw();   // "Circle" — decided at runtime
\`\`\`

---

### Summary

| Pillar | Core Idea | Mechanism |
|---|---|---|
| Encapsulation | Data hiding | Access specifiers |
| Abstraction | Complexity hiding | Abstract classes / interfaces |
| Inheritance | Code reuse | \`:\` (C++) / \`extends\` (Java) |
| Polymorphism | One interface, many forms | Overloading + virtual functions |`,
  },
  q2: {
    questionId: 'q2',
    source: 'AI',
    verified: true,
    markdown: `## Polymorphism in OOP

Polymorphism means "many forms" — the same function behaves differently depending on context.

---

### Compile-Time Polymorphism (Static Binding)

Resolved at **compile time** via **function overloading**.

\`\`\`cpp
class Math {
public:
    int add(int a, int b)          { return a + b; }
    double add(double a, double b) { return a + b; }
};
\`\`\`

---

### Runtime Polymorphism (Dynamic Binding)

Resolved at **runtime** via **virtual functions**.

\`\`\`cpp
class Animal {
public:
    virtual void sound() { cout << "Some sound"; }
};
class Dog : public Animal {
public:
    void sound() override { cout << "Woof!"; }
};

Animal* a = new Dog();
a->sound();   // "Woof!" — resolved at runtime via vtable
\`\`\`

---

### Key Differences

| Aspect | Compile-Time | Runtime |
|---|---|---|
| Binding | Early (compile) | Late (runtime) |
| Mechanism | Overloading | Virtual functions |
| Performance | Faster | Slight vtable overhead |`,
  },
}

// ── Fallback solution for questions without one ────────────────────────────────

export function getMockSolution(question: IQuestion): ISolution {
  return {
    questionId: question.id,
    source: 'AI',
    verified: false,
    markdown: `## ${question.body}\n\n*Solution is being generated. Check back soon.*\n\n**Topics:** ${question.topics.join(', ')}\n\n**Marks:** ${question.marks}`,
  }
}
