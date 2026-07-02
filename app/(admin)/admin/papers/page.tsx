'use client'

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import PaperUploadForm from '@/app/(admin)/_components/PaperUploadForm'
import PaperForm, { type PaperFormValues } from '@/app/(admin)/_components/PaperForm'
import { PaperTable, type PaperItem } from '@/app/(admin)/_components/PaperTable'

interface ApiResponse<T> {
    success: boolean
    data?: T
    error?: string
}

interface SubjectOption {
    _id: string
    admin_name: string
    display_name: string
    is_active: boolean
}

export default function AdminPapersPage() {
    const [papers, setPapers] = useState<PaperItem[]>([])
    const [subjects, setSubjects] = useState<SubjectOption[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [editingPaper, setEditingPaper] = useState<PaperItem | null>(null)
    const [uploadModalOpen, setUploadModalOpen] = useState(false)
    const [formOpen, setFormOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [deactivatingId, setDeactivatingId] = useState<string | null>(null)
    const [currentYear, setCurrentYear] = useState<number | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [yearFilter, setYearFilter] = useState('all')
    const [examTypeFilter, setExamTypeFilter] = useState('all')
    const [parseStatusFilter, setParseStatusFilter] = useState('all')
    const [activeStatusFilter, setActiveStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')

    const fetchPapers = async () => {
        setLoading(true)
        setError(null)
        try {
            const response = await fetch('/api/admin/papers/manage')
            const result = (await response.json()) as ApiResponse<PaperItem[]>
            if (!response.ok || !result.success) {
                setError(result.error || 'Unable to load papers')
                setPapers([])
            } else {
                setPapers(result.data ?? [])
            }
        } catch (err) {
            setError('Unable to load papers')
        } finally {
            setLoading(false)
        }
    }

    const fetchSubjects = async () => {
        try {
            const response = await fetch('/api/admin/subjects')
            const result = (await response.json()) as { success: boolean; subjects?: SubjectOption[]; error?: string }
            if (!response.ok || !result.success) {
                setSubjects([])
            } else {
                setSubjects(result.subjects ?? [])
            }
        } catch (err) {
            setSubjects([])
        }
    }

    useEffect(() => {
        void fetchPapers()
        void fetchSubjects()
    }, [])

    useEffect(() => {
        setCurrentYear(new Date().getFullYear())
    }, [])

    const activeSubjects = useMemo(() => subjects.filter((subject) => subject.is_active), [subjects])

    const defaultFormValues: PaperFormValues = useMemo(
        () => ({
            display_name: editingPaper?.display_name ?? '',
            subject_id: editingPaper?.subject_id?._id ?? '',
            subject_name_on_paper: editingPaper?.subject_name_on_paper ?? '',
            subject_code_on_paper: editingPaper?.subject_code_on_paper ?? '',
            year: editingPaper?.year ?? currentYear ?? 2026,
            exam_type: editingPaper?.exam_type ?? 'midsem',
            parse_status: editingPaper?.parse_status ?? 'pending',
            parse_error: editingPaper?.parse_error ?? '',
            is_active: editingPaper?.is_active ?? true,
        }),
        [editingPaper, currentYear]
    )

    const uniqueYears = useMemo(
        () => Array.from(new Set(papers.map((paper) => paper.year).filter((year): year is number => year != null))).sort((a, b) => b - a),
        [papers]
    )

    const uniqueExamTypes = useMemo(
        () => Array.from(new Set(papers.map((paper) => paper.exam_type).filter((type): type is string => type != null))).sort(),
        [papers]
    )

    const uniqueParseStatuses = useMemo(
        () => Array.from(new Set(papers.map((paper) => paper.parse_status).filter((status): status is string => status != null))).sort(),
        [papers]
    )

    const filteredPapers = useMemo(() => {
        const query = searchQuery.trim().toLowerCase()

        return papers.filter((paper) => {
            const searchableText = [
                paper.display_name,
                paper.subject_id?.admin_name ?? '',
                paper.subject_id?.display_name ?? '',
                paper.year?.toString() ?? '',
                paper.exam_type ?? '',
                paper.parse_status ?? '',
            ]
                .join(' ')
                .toLowerCase()

            const matchesSearch = query === '' || searchableText.includes(query)
            const matchesYear = yearFilter === 'all' || paper.year?.toString() === yearFilter
            const matchesExamType = examTypeFilter === 'all' || paper.exam_type === examTypeFilter
            const matchesParseStatus = parseStatusFilter === 'all' || paper.parse_status === parseStatusFilter
            const matchesActiveStatus =
                activeStatusFilter === 'all' ||
                (activeStatusFilter === 'active' ? paper.is_active : !paper.is_active)

            return matchesSearch && matchesYear && matchesExamType && matchesParseStatus && matchesActiveStatus
        })
    }, [papers, searchQuery, yearFilter, examTypeFilter, parseStatusFilter, activeStatusFilter])

    const clearFilters = () => {
        setSearchQuery('')
        setYearFilter('all')
        setExamTypeFilter('all')
        setParseStatusFilter('all')
        setActiveStatusFilter('all')
    }

    const openUploadModal = () => {
        setEditingPaper(null)
        setFormError(null)
        setFormOpen(false)
        setUploadModalOpen(true)
    }

    const closeUploadModal = () => {
        setUploadModalOpen(false)
    }

    const openEditForm = (paper: PaperItem) => {
        setEditingPaper(paper)
        setFormError(null)
        setUploadModalOpen(false)
        setFormOpen(true)
    }

    const handleCancel = () => {
        setFormOpen(false)
        setEditingPaper(null)
        setFormError(null)
    }

    const handleFormSubmit = async (values: PaperFormValues) => {
        if (!editingPaper) return

        setSubmitting(true)
        setFormError(null)

        try {
            const response = await fetch(`/api/admin/papers/${editingPaper._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(values),
            })
            const result = await response.json()
            if (!response.ok || !result.success) {
                setFormError(result.error || 'Unable to update paper')
                return
            }

            await fetchPapers()
            setFormOpen(false)
            setEditingPaper(null)
        } catch (err) {
            setFormError('Unable to update paper')
        } finally {
            setSubmitting(false)
        }
    }

    const handleDeactivate = async (paper: PaperItem) => {
        if (!confirm(`Deactivate paper "${paper.display_name}"?`)) {
            return
        }

        setDeactivatingId(paper._id)
        try {
            const response = await fetch(`/api/admin/papers/${paper._id}`, {
                method: 'DELETE',
            })
            const result = await response.json()
            if (!response.ok || !result.success) {
                setError(result.error || 'Unable to deactivate paper')
            } else {
                await fetchPapers()
            }
        } catch (err) {
            setError('Unable to deactivate paper')
        } finally {
            setDeactivatingId(null)
        }
    }

    return (
        <div className="min-h-full bg-background px-6 py-6">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-lg font-bold tracking-tight text-foreground">Paper Management</h1>
                    <p className="text-xs text-muted-foreground">Upload, edit metadata, and deactivate papers.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button onClick={openUploadModal}>Upload Paper</Button>
                    <Button variant="outline" onClick={fetchPapers}>Refresh Papers</Button>
                </div>
            </div>

            <div className="space-y-6">
                {uploadModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                        <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-background shadow-lg">
                            <div className="flex items-center justify-between border-b border-border px-5 py-4">
                                <div>
                                    <h2 className="text-base font-semibold text-foreground">Upload paper</h2>
                                    <p className="text-xs text-muted-foreground">Attach a paper PDF to an active subject.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={closeUploadModal}
                                    className="rounded-md px-3 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                                >
                                    Close
                                </button>
                            </div>
                            <div className="px-5 py-5">
                                <PaperUploadForm
                                    subjects={activeSubjects}
                                    onCancel={closeUploadModal}
                                    onSuccess={async () => {
                                        await fetchPapers()
                                        setUploadModalOpen(false)
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {formOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                        <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-background shadow-lg">
                            <div className="flex items-center justify-between border-b border-border px-5 py-4">
                                <div>
                                    <h2 className="text-sm font-semibold text-foreground">Edit paper metadata</h2>
                                    <p className="text-xs text-muted-foreground">Update display fields and parser status for the selected paper.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="rounded-md px-3 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                                >
                                    Close
                                </button>
                            </div>
                            <div className="px-5 py-5">
                                <PaperForm
                                    initialValues={defaultFormValues}
                                    onSubmit={handleFormSubmit}
                                    onCancel={handleCancel}
                                    submitting={submitting}
                                    error={formError ?? undefined}
                                    subjects={activeSubjects}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {loading && (
                    <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
                        Loading papers...
                    </div>
                )}

                {error && !loading && (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                        {error}
                    </div>
                )}

                {!loading && !error && (
                    <div className="space-y-4">
                        <div className="rounded-lg border border-border bg-card p-4">
                            <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                                <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                                    <label className="space-y-2 text-sm text-foreground">
                                        <span className="font-medium">Search</span>
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(event) => setSearchQuery(event.target.value)}
                                            placeholder="Display name, subject, year, exam, status"
                                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                        />
                                    </label>

                                    <label className="space-y-2 text-sm text-foreground">
                                        <span className="font-medium">Year</span>
                                        <select
                                            value={yearFilter}
                                            onChange={(event) => setYearFilter(event.target.value)}
                                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                        >
                                            <option value="all">All</option>
                                            {uniqueYears.map((year) => (
                                                <option key={year} value={year.toString()}>
                                                    {year}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="space-y-2 text-sm text-foreground">
                                        <span className="font-medium">Exam Type</span>
                                        <select
                                            value={examTypeFilter}
                                            onChange={(event) => setExamTypeFilter(event.target.value)}
                                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                        >
                                            <option value="all">All</option>
                                            {uniqueExamTypes.map((examType) => (
                                                <option key={examType} value={examType}>
                                                    {examType}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="space-y-2 text-sm text-foreground">
                                        <span className="font-medium">Parse Status</span>
                                        <select
                                            value={parseStatusFilter}
                                            onChange={(event) => setParseStatusFilter(event.target.value)}
                                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                        >
                                            <option value="all">All</option>
                                            {uniqueParseStatuses.map((status) => (
                                                <option key={status} value={status}>
                                                    {status}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>

                                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                    <label className="space-y-2 text-sm text-foreground">
                                        <span className="font-medium">Active Status</span>
                                        <select
                                            value={activeStatusFilter}
                                            onChange={(event) => setActiveStatusFilter(event.target.value as 'all' | 'active' | 'inactive')}
                                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                        >
                                            <option value="all">All</option>
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </label>

                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="inline-flex items-center justify-center rounded-md border border-border bg-muted px-3 py-2 text-sm font-medium text-foreground transition-colors duration-75 hover:bg-muted/80"
                                    >
                                        Clear Filters
                                    </button>
                                </div>
                            </div>

                            <div className="mt-4 text-sm text-muted-foreground">
                                Showing {filteredPapers.length} of {papers.length} papers
                            </div>
                        </div>

                        <PaperTable
                            papers={filteredPapers}
                            onEdit={openEditForm}
                            onDeactivate={handleDeactivate}
                            deactivatingId={deactivatingId ?? undefined}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}
