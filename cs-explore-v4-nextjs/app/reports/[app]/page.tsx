//cs-explore-v4-nextjs/app/reports/[app]/page.tsx
'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PageWrapper from "@/components/PageWrapper";
import ReportTable from "@/components/Reports/Dashboard/ReportTable";
import Loader from "@/components/Loader";

type SessionInfo = {
  user: { email: string; username: string };
  projects: { id: number | string; name: string }[]; // comes from /api/reports
};

export default function DashboardPage() {
  const { app } = useParams();
  const [reports, setReports] = useState<any[]>([]);
  const [columns, setColumns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!app) return;

    const fetchReports = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/reports?app=${app}&limit=50`, {
          // small cache to smooth rapid navigations; tweak or remove if you wish
          cache: 'no-store',
        });
        const data = await res.json();

        // Build a local map from the projects returned by the API
        const session: SessionInfo = data.session;
        const projectMap = new Map(
          (session?.projects ?? []).map(p => [String(p.id), p.name])
        );

        // Prefer server-enriched projectName; otherwise fill from session map
        const enriched = (data.reports ?? []).map((r: any) => ({
          ...r,
          projectName:
            r.projectName ??
            (r.projectId != null ? projectMap.get(String(r.projectId)) : undefined) ??
            '—',
        }));

        setReports(enriched);
        setColumns(data.columns);
      } catch (e) {
        console.error('Failed to fetch reports', e);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [app]);

  return (
    <PageWrapper>
      {(meta) =>
        loading ? (
          <Loader show={true} />
        ) : (
          <ReportTable
            columns={columns}
            reports={reports}
            appName={meta.appName}
          />
        )
      }
    </PageWrapper>
  );
}
