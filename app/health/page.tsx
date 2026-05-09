"use client";

import { useState } from 'react';

export default function Health() {
    const [healthStatus, setHealthStatus] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const checkSystemHealth = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/health');
            const data = await response.json();
            setHealthStatus(data);
        } catch (error: any) {
            setHealthStatus({ status: 'ERROR', message: error.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50 p-8 font-sans">
            <h1 className="text-3xl font-bold tracking-tight">KIIT Katalog V2</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">System Health Dashboard</p>

            <button
                onClick={checkSystemHealth}
                disabled={loading}
                className="mt-6 bg-[#2f8d46] hover:bg-[#236b34] text-white text-sm font-semibold py-2 px-4 rounded-md transition-colors duration-75 focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:opacity-50"
            >
                {loading ? 'Pinging System...' : 'Run Healthcheck'}
            </button>

            {healthStatus && (
                <div className="mt-6 border border-zinc-200 dark:border-zinc-800 rounded-md p-4 bg-zinc-50 dark:bg-zinc-900/50">
                    <h2 className="text-sm font-semibold mb-2 tracking-tight">Diagnostic Response</h2>
                    <pre className="text-xs text-zinc-700 dark:text-zinc-300 overflow-x-auto">
                        {JSON.stringify(healthStatus, null, 2)}
                    </pre>
                </div>
            )}
        </div>
    );
}
