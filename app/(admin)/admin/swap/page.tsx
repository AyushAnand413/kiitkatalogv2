'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { SwapSectionConfig, SWAP_BRANCHES, SEMESTERS, SwapBranch } from '@/lib/types/swap';

// ============================================================
// CONFIG ROW
// ============================================================
function ConfigRow({
  config,
  onDelete,
}: {
  config: SwapSectionConfig;
  onDelete: (id: string) => void;
}) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm(`Delete config for ${config.branch} ${config.semester}?`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/swap-config/${config._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) onDelete(config._id);
    } catch {
      alert('Failed to delete. Try again.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex items-start justify-between gap-4 py-4 border-b border-border last:border-0">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-foreground">{config.branch}</span>
          <span className="text-xs text-muted-foreground">·</span>
          <span className="text-sm text-muted-foreground">{config.semester}</span>
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
            {config.sections.length} sections
          </span>
        </div>
        <p className="text-xs text-muted-foreground truncate">
          {config.sections.slice(0, 8).join(', ')}
          {config.sections.length > 8 && ` ... +${config.sections.length - 8} more`}
        </p>
      </div>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="flex-shrink-0 text-xs text-red-500 hover:text-red-600 border border-red-200 dark:border-red-900 rounded-lg px-3 py-1.5 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors disabled:opacity-50"
      >
        {deleting ? 'Deleting...' : 'Delete'}
      </button>
    </div>
  );
}

// ============================================================
// ADD CONFIG FORM
// ============================================================
function AddConfigForm({ onAdded }: { onAdded: (config: SwapSectionConfig) => void }) {
  const [branch, setBranch] = useState<SwapBranch | ''>('');
  const [semester, setSemester] = useState('');
  const [mode, setMode] = useState<'count' | 'manual'>('count');
  const [sectionCount, setSectionCount] = useState('');
  const [manualSections, setManualSections] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit() {
    setError('');
    setSuccess('');

    if (!branch || !semester) {
      setError('Branch and semester are required.');
      return;
    }

    if (mode === 'count' && (!sectionCount || parseInt(sectionCount) < 1)) {
      setError('Enter a valid section count.');
      return;
    }

    if (mode === 'manual' && !manualSections.trim()) {
      setError('Enter at least one section.');
      return;
    }

    const payload: Record<string, unknown> = { branch, semester };

    if (mode === 'count') {
      payload.sectionCount = parseInt(sectionCount);
    } else {
      payload.sections = manualSections
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/swap-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!data.success) {
        setError(data.message || 'Failed to save.');
        return;
      }

      setSuccess(data.message);
      onAdded(data.data);

      // Reset form
      setBranch('');
      setSemester('');
      setSectionCount('');
      setManualSections('');
    } catch {
      setError('Network error. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h2 className="text-sm font-medium text-foreground mb-4">Add / update config</h2>

      <div className="space-y-4">

        {/* Branch + Semester */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Branch <span className="text-red-500">*</span>
            </label>
            <select
              value={branch}
              onChange={e => setBranch(e.target.value as SwapBranch)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Select</option>
              {SWAP_BRANCHES.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Semester <span className="text-red-500">*</span>
            </label>
            <select
              value={semester}
              onChange={e => setSemester(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Select</option>
              {SEMESTERS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Mode toggle */}
        <div>
          <label className="block text-xs font-medium text-foreground mb-2">
            Section input method
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setMode('count')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                mode === 'count'
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              By count
            </button>
            <button
              onClick={() => setMode('manual')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                mode === 'manual'
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              Manual list
            </button>
          </div>
        </div>

        {/* Count input */}
        {mode === 'count' && (
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Number of sections
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={sectionCount}
              onChange={e => setSectionCount(e.target.value)}
              placeholder="e.g. 48 → generates CSE-1 to CSE-48"
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            {branch && sectionCount && parseInt(sectionCount) > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                Will generate: {branch}-1, {branch}-2, ... {branch}-{sectionCount}
              </p>
            )}
          </div>
        )}

        {/* Manual input */}
        {mode === 'manual' && (
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Section names (comma-separated)
            </label>
            <textarea
              value={manualSections}
              onChange={e => setManualSections(e.target.value)}
              placeholder="CSE-1, CSE-2, CSE-3A, CSE-3B ..."
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
            />
          </div>
        )}

        {error && (
          <p className="text-xs text-red-500 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {success && (
          <p className="text-xs text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 rounded-lg px-3 py-2">
            {success}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save config'}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// MAIN PAGE
// ============================================================
export default function SwapAdminPage() {
  const [configs, setConfigs] = useState<SwapSectionConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchConfigs();
  }, []);

  async function fetchConfigs() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/swap-config');
      const data = await res.json();
      if (data.success) setConfigs(data.data);
      else setError('Failed to load configs.');
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  }

  function handleAdded(newConfig: SwapSectionConfig) {
    setConfigs(prev => {
      // Replace if same branch+semester exists, else append
      const exists = prev.findIndex(
        c => c.branch === newConfig.branch && c.semester === newConfig.semester
      );
      if (exists >= 0) {
        const updated = [...prev];
        updated[exists] = newConfig;
        return updated;
      }
      return [...prev, newConfig];
    });
  }

  function handleDeleted(id: string) {
    setConfigs(prev => prev.filter(c => c._id !== id));
  }

  // Group configs by branch for display
  const grouped = SWAP_BRANCHES.reduce((acc, branch) => {
    acc[branch] = configs.filter(c => c.branch === branch);
    return acc;
  }, {} as Record<string, SwapSectionConfig[]>);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link
                href="/swap"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Section Swap
              </Link>
            </div>
            <h1 className="text-2xl font-semibold text-foreground">
              Section config
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Define valid sections per branch per semester. Students see these in the register form dropdowns.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Add form */}
          <div>
            <AddConfigForm onAdded={handleAdded} />
          </div>

          {/* Config list */}
          <div>
            <h2 className="text-sm font-medium text-foreground mb-3">
              Current configs
              {configs.length > 0 && (
                <span className="ml-2 text-xs text-muted-foreground font-normal">
                  ({configs.length} total)
                </span>
              )}
            </h2>

            {loading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : error ? (
              <p className="text-sm text-red-500">{error}</p>
            ) : configs.length === 0 ? (
              <div className="border border-dashed border-border rounded-xl px-5 py-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No configs yet. Add one using the form.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {SWAP_BRANCHES.map(branch => {
                  const branchConfigs = grouped[branch];
                  if (branchConfigs.length === 0) return null;
                  return (
                    <div key={branch} className="bg-card border border-border rounded-xl px-5 py-1">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider py-3">
                        {branch}
                      </p>
                      {branchConfigs.map(config => (
                        <ConfigRow
                          key={config._id}
                          config={config}
                          onDelete={handleDeleted}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}