//cs-explore-v4-nextjs/app/admin-pages/[app]/page.tsx
'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PageWrapper from "@/components/PageWrapper";
import AdminTable from "@/components/AdminPages/Dashboard/AdminTable";
import Loader from "@/components/Loader";
import ReorderTable from '@/components/AdminPages/EditPage/ReorderTable';

export default function DashboardPage() {
  const { app } = useParams();
  const [reports, setReports] = useState<any[]>([]);
  const [columns, setColumns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin-pages?app=${app}`);
        const data = await res.json();
        setReports(data.reports);
        setColumns(data.columns);
      } catch (err) {
        console.error("Failed to fetch reports:", err);
      } finally {
        setLoading(false);
      }
    };

    if (app) fetchReports();
  }, [app]);

  return (
    <PageWrapper>
      {(meta) =>
        loading ? (
          <Loader show={true} />
        ) : (
          app == 'kantata-missions-categories' ?
            <ReorderTable
              mode="categories"
              app={app as string}
              initialItems={reports}
              onChange={(updated) => console.log('[AdminPages][DashboardPage] Reordered categories:', updated)}
            />
            :
            <AdminTable
              columns={columns}
              reports={reports}
              appName={meta.appName}
            />
        )
      }
    </PageWrapper>
  );
}
