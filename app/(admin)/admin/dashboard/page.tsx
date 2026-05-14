'use client';

import PaperUploadForm from '../../components/PaperUploadForm';

export default function AdminDashboardPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-2">Admin Dashboard</h1>
      <p className="text-zinc-600 mb-8">Manage papers, subjects, and system configuration</p>
      
      <div className="grid gap-8 max-w-2xl">
        {/* Paper Upload Section */}
        <section className="border border-zinc-200 rounded-md p-6 bg-white">
          <h2 className="text-xl font-semibold mb-4 tracking-tight">Upload Exam Paper</h2>
          <PaperUploadForm />
        </section>

        {/* Additional Admin Sections (Placeholder) */}
        <section className="border border-zinc-200 rounded-md p-6 bg-white">
          <h2 className="text-xl font-semibold mb-4 tracking-tight">Quick Stats</h2>
          <p className="text-zinc-600 text-sm">Coming soon...</p>
        </section>
      </div>
    </div>
  );
}
