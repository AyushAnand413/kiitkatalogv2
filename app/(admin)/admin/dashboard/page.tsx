"use client"

import { useState } from "react"
import { FileText, BookOpen, Users, Upload, CheckCircle, Clock, XCircle, TrendingUp, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

// ── Types ────────────────────────────────────────────────────────────────────

type ContributionStatus = "PENDING" | "APPROVED" | "REJECTED"

type Contribution = {
  id: string
  fileName: string
  fileType: "PDF" | "PPT" | "HANDWRITTEN"
  subject: string
  subjectCode: string
  semester: number
  uploader: string
  uploaderEmail: string
  uploadedAt: string
  status: ContributionStatus
  examType?: "MID" | "END" | "SUPPLE"
  year?: number
}

// ── Mock data ────────────────────────────────────────────────────────────────

const STATS = [
  { label: "Total papers", value: "1,289", delta: "+24 this week", icon: FileText, positive: true },
  { label: "Subjects", value: "58", delta: "+2 this month", icon: BookOpen, positive: true },
  { label: "Pending review", value: "7", delta: "3 urgent", icon: Clock, positive: false },
  { label: "Contributors", value: "143", delta: "+11 this month", icon: Users, positive: true },
]

const CONTRIBUTIONS: Contribution[] = [
  { id: "c1", fileName: "CS21001_OOP_MID_2024.pdf", fileType: "PDF", subject: "Object Oriented Programming", subjectCode: "CS21001", semester: 3, uploader: "Aryan Sharma", uploaderEmail: "22053001@kiit.ac.in", uploadedAt: "2h ago", status: "PENDING", examType: "MID", year: 2024 },
  { id: "c2", fileName: "CS21004_DBMS_END_2024.pdf", fileType: "PDF", subject: "Database Management Systems", subjectCode: "CS21004", semester: 3, uploader: "Priya Singh", uploaderEmail: "22053142@kiit.ac.in", uploadedAt: "5h ago", status: "PENDING", examType: "END", year: 2024 },
  { id: "c3", fileName: "CS10002_DS_Notes_Unit3.pptx", fileType: "PPT", subject: "Data Structures", subjectCode: "CS10002", semester: 2, uploader: "Rahul Patra", uploaderEmail: "22053098@kiit.ac.in", uploadedAt: "1d ago", status: "PENDING" },
  { id: "c4", fileName: "MA21001_NM_END_2023.pdf", fileType: "PDF", subject: "Numerical Methods", subjectCode: "MA21001", semester: 3, uploader: "Sneha Das", uploaderEmail: "21053217@kiit.ac.in", uploadedAt: "1d ago", status: "APPROVED", examType: "END", year: 2023 },
  { id: "c5", fileName: "CS21007_DAA_MID_2024.pdf", fileType: "PDF", subject: "Design & Analysis of Algorithms", subjectCode: "CS21007", semester: 4, uploader: "Kunal Verma", uploaderEmail: "22053306@kiit.ac.in", uploadedAt: "2d ago", status: "APPROVED", examType: "MID", year: 2024 },
  { id: "c6", fileName: "random_file_no_relevance.docx", fileType: "PDF", subject: "Computer Networks", subjectCode: "CS21005", semester: 3, uploader: "Unknown User", uploaderEmail: "22099999@kiit.ac.in", uploadedAt: "3d ago", status: "REJECTED" },
  { id: "c7", fileName: "CS21003_OS_Handwritten_Unit2.jpg", fileType: "HANDWRITTEN", subject: "Operating Systems", subjectCode: "CS21003", semester: 3, uploader: "Anisha Roy", uploaderEmail: "22053411@kiit.ac.in", uploadedAt: "4h ago", status: "PENDING" },
]

const RECENT_UPLOADS = [
  { name: "CS21001_OOP_END_2024.pdf", subject: "OOP", processedAt: "Just now", questions: 12, status: "COMPLETED" },
  { name: "CS21004_DBMS_MID_2024.pdf", subject: "DBMS", processedAt: "1h ago", questions: 8, status: "COMPLETED" },
  { name: "CS10002_DS_END_2023.pdf", subject: "Data Structures", processedAt: "3h ago", questions: 14, status: "PROCESSING" },
  { name: "MA21001_NM_MID_2023.pdf", subject: "Numerical Methods", processedAt: "6h ago", questions: 6, status: "COMPLETED" },
]

// ── Sub-components ───────────────────────────────────────────────────────────

function StatCard({ label, value, delta, icon: Icon, positive }: typeof STATS[number]) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <div className="flex size-7 items-center justify-center rounded-md bg-muted">
          <Icon className="size-3.5 text-muted-foreground" />
        </div>
      </div>
      <p className="mb-1 text-2xl font-bold tracking-tight text-foreground">{value}</p>
      <p className={cn("text-xs font-medium", positive ? "text-primary" : "text-amber-600 dark:text-amber-500")}>
        {delta}
      </p>
    </div>
  )
}

const STATUS_CONFIG: Record<ContributionStatus, { label: string; icon: typeof CheckCircle; className: string; stripClass: string }> = {
  PENDING: { label: "Pending", icon: Clock, className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900", stripClass: "border-l-amber-400" },
  APPROVED: { label: "Approved", icon: CheckCircle, className: "bg-accent text-accent-foreground border-[#c3dfc9]", stripClass: "border-l-primary" },
  REJECTED: { label: "Rejected", icon: XCircle, className: "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900", stripClass: "border-l-destructive" },
}

const FILE_TYPE_STYLE: Record<Contribution["fileType"], string> = {
  PDF: "bg-red-50 text-red-600 border-red-100 dark:bg-red-950/30 dark:text-red-400",
  PPT: "bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-950/30 dark:text-orange-400",
  HANDWRITTEN: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/30 dark:text-blue-400",
}

function ContributionCard({
  contribution,
  onApprove,
  onReject,
}: {
  contribution: Contribution
  onApprove: (id: string) => void
  onReject: (id: string) => void
}) {
  const config = STATUS_CONFIG[contribution.status]
  const StatusIcon = config.icon

  return (
    <div className={cn("rounded-lg border border-border bg-card border-l-4 p-4", config.stripClass)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1 min-w-0">
          {/* File name + badges */}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className={cn("rounded border px-1.5 py-px text-[10px] font-medium", FILE_TYPE_STYLE[contribution.fileType])}>
              {contribution.fileType}
            </span>
            {contribution.examType && (
              <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                {contribution.examType}
              </span>
            )}
            {contribution.year && (
              <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                {contribution.year}
              </span>
            )}
            <span className={cn("flex items-center gap-1 rounded border px-1.5 py-px text-[10px] font-medium", config.className)}>
              <StatusIcon className="size-2.5" />
              {config.label}
            </span>
          </div>

          {/* Filename */}
          <p className="mb-1 truncate font-mono text-xs font-medium text-foreground">
            {contribution.fileName}
          </p>

          {/* Subject + uploader */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{contribution.subject}</span>
            <span>{contribution.subjectCode} · Sem {contribution.semester}</span>
            <span>{contribution.uploader} · {contribution.uploaderEmail}</span>
            <span>{contribution.uploadedAt}</span>
          </div>
        </div>

        {/* Actions — only for pending */}
        {contribution.status === "PENDING" && (
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onReject(contribution.id)}
              className="text-destructive border-destructive/30 hover:bg-destructive/5 hover:border-destructive"
            >
              Reject
            </Button>
            <Button
              size="sm"
              onClick={() => onApprove(contribution.id)}
            >
              Approve
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

type FilterTab = "ALL" | "PENDING" | "APPROVED" | "REJECTED"

export default function AdminDashboardPage() {
  const [contributions, setContributions] = useState(CONTRIBUTIONS)
  const [activeTab, setActiveTab] = useState<FilterTab>("PENDING")

  const handleApprove = (id: string) => {
    setContributions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "APPROVED" as const } : c))
    )
  }

  const handleReject = (id: string) => {
    setContributions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "REJECTED" as const } : c))
    )
  }

  const filtered = activeTab === "ALL"
    ? contributions
    : contributions.filter((c) => c.status === activeTab)

  const pendingCount = contributions.filter((c) => c.status === "PENDING").length

  return (
    <div className="min-h-full bg-background">

      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div className="border-b border-border bg-background px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground">Overview</h1>
            <p className="text-xs text-muted-foreground">Thursday, 14 May 2026</p>
          </div>
          <Button size="sm">
            <Upload className="mr-1.5 size-3.5" />
            Upload paper
          </Button>
        </div>
      </div>

      <div className="space-y-8 px-6 py-6">

        {/* ── Stats grid ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STATS.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        {/* ── Contribution queue ──────────────────────────────────────── */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Contribution queue</h2>
              <p className="text-xs text-muted-foreground">
                {pendingCount} pending review
              </p>
            </div>
          </div>

          {/* Filter tabs */}
          <div className="mb-4 flex items-center gap-1.5">
            {(["PENDING", "APPROVED", "REJECTED", "ALL"] as FilterTab[]).map((tab) => {
              const count = tab === "ALL" ? contributions.length : contributions.filter((c) => c.status === tab).length
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activeTab === tab
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  )}
                >
                  {tab === "ALL" ? "All" : tab.charAt(0) + tab.slice(1).toLowerCase()}
                  <span className={cn(
                    "rounded px-1 py-px text-[10px] font-semibold",
                    activeTab === tab ? "bg-white/20 text-background" : "bg-background text-muted-foreground"
                  )}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Cards */}
          <div className="space-y-2.5">
            {filtered.map((contribution) => (
              <ContributionCard
                key={contribution.id}
                contribution={contribution}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            ))}
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12 text-center">
                <CheckCircle className="mb-2 size-6 text-muted-foreground/40" />
                <p className="text-sm font-medium text-muted-foreground">No contributions here</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Recent AI pipeline activity ─────────────────────────────── */}
        <div>
          <h2 className="mb-4 text-sm font-semibold text-foreground">Recent pipeline activity</h2>
          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-4 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">File</th>
                  <th className="px-4 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Subject</th>
                  <th className="px-4 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Questions</th>
                  <th className="px-4 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Processed</th>
                  <th className="px-4 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {RECENT_UPLOADS.map((item) => (
                  <tr key={item.name} className="hover:bg-muted/20 transition-colors duration-75">
                    <td className="px-4 py-3 font-mono text-xs text-foreground">{item.name}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{item.subject}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Sparkles className="size-3 text-primary" />
                        {item.questions} extracted
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{item.processedAt}</td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        "rounded border px-1.5 py-px text-[10px] font-medium",
                        item.status === "COMPLETED"
                          ? "bg-accent text-accent-foreground border-[#c3dfc9]"
                          : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
                      )}>
                        {item.status === "COMPLETED" ? "Completed" : "Processing..."}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  )
}
