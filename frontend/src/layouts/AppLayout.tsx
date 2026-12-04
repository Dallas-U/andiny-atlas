import type { ReactNode } from "react";

import DashboardHeader from "../features/dashboard/components/DashboardHeader";
import DashboardSidebar from "../features/dashboard/components/DashboardSidebar";

type AppLayoutProps = {
    children: ReactNode;
};

function AppLayout({ children }: AppLayoutProps) {
    return (
        <div className="atlas-app-shell min-h-screen bg-[#F3F6FA] text-[#1C2D42] md:grid md:grid-cols-[190px_minmax(0,1fr)]">
            <DashboardSidebar />
            <div className="min-w-0">
                <DashboardHeader />
                {children}
            </div>
        </div>
    );
}

export default AppLayout;
