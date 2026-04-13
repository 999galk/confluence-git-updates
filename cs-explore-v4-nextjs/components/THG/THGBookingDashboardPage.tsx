// components/THG/THGBookingDashboardPage.tsx
'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import PageWrapper from '@/components/PageWrapper';
import BootstrapClient from '@/components/BootstrapClient';
import ReportTable from '@/components/Reports/Dashboard/ReportTable'

const FilterNav = dynamic(() => import('@/components/THG/FilterNav'), { ssr: false });
const GanttBoard = dynamic(() => import('@/components/THG/GanttBoard'), { ssr: false });
const ExportCSV = dynamic(() => import('@/components/THG/ExportCSV'), { ssr: false });
const FilterModal = dynamic(() => import('@/components/THG/FilterModal'), { ssr: false });


export default function THGBookingDashboardPage({ campaigns, staticData, columns }: { campaigns: any[]; staticData: any, columns: any[] }) {
    const [filteredCampaigns, setFilteredCampaigns] = useState(campaigns);
    const [dayView, setDayView] = useState(1);
    const [isModalVisible, setModalVisible] = useState(false);

    const handleFilter = ({ brand, website }: { brand: string; website: string }) => {
        const filtered = campaigns.filter((c) => {
            const matchesBrand = brand ? c.brand?.toLowerCase().includes(brand.toLowerCase()) : true;
            const matchesWebsite = website ? c.website?.toLowerCase().includes(website.toLowerCase()) : true;
            return matchesBrand && matchesWebsite;
        });
        setFilteredCampaigns(filtered);
    };

    return (
        <>
            <PageWrapper>
                {(meta) => (
                    <>
                        <BootstrapClient />
                        <div className="app">
                            <div className="app-container">
                                <FilterNav
                                    campaigns={campaigns}
                                    staticData={staticData}
                                    onFilter={handleFilter}
                                    onTimelineChange={setDayView}
                                    onOpenModal={() => setModalVisible(true)}
                                />
                                <GanttBoard campaigns={filteredCampaigns} dayView={dayView} />
                                <ExportCSV campaigns={filteredCampaigns} />
                                    <ReportTable
                                        columns={columns}
                                        reports={filteredCampaigns}
                                        appName={meta.appName}
                                    />
                            </div>
                        </div>

                        {/* ✅ Modal is now part of the same JSX tree */}
                        <FilterModal
                            staticData={staticData}
                            onFilter={handleFilter}
                            isVisible={isModalVisible}
                            onClose={() => setModalVisible(false)}
                        />

                    </>
                )}
            </PageWrapper>
        </>
    );
}
