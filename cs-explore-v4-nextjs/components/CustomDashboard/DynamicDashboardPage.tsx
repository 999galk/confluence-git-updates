// components/CustomDashboard/DynamicDashboardPage.tsx
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PageWrapper from '@/components/PageWrapper';
import EmbeddedDashboard from '@/components/CustomDashboard/EmbeddedDashboard';

export default function DynamicDashboardPage() {
    const searchParams = useSearchParams();
    const selectedId = searchParams.get('id');
    const [dashboards, setDashboards] = useState<any[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);

    useEffect(() => {
        const fetchDashboards = async () => {
            const res = await fetch('/api/custom-dashboard');
            const data = await res.json();
            setDashboards(data.dashboards || []);
            setActiveId(selectedId || data.activeDashboard?.dashboardId || null);
        };

        fetchDashboards();
    }, []);

    useEffect(() => {
        if (selectedId) setActiveId(selectedId);
    }, [selectedId]);

    return (
        <PageWrapper>
            {(meta) => (
                <div className="dashboard-wrapper" style={{ marginTop: '1rem' }}>
                    {dashboards.length > 0 && (
                        <div className="mb-4 text-center">
                            <label htmlFor="dashboard-select" className="mr-2 font-semibold">
                                Select Dashboard:
                            </label>
                            <select
                                id="dashboard-select"
                                value={activeId || ''}
                                onChange={(e) => {
                                    const newId = e.target.value;
                                    const params = new URLSearchParams(window.location.search);
                                    params.set('id', newId);
                                    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
                                    setActiveId(newId);
                                }}
                                className="border rounded px-2 py-1"
                            >
                                {dashboards.map((d: any) => (
                                    <option key={d.dashboardId} value={d.dashboardId}>
                                        {d.customerName}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {activeId && <EmbeddedDashboard dashboardId={activeId} />}
                </div>
            )}
        </PageWrapper>
    );
}
