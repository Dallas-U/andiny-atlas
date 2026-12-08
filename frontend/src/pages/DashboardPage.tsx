import { ArrowUpRight, Check, ClipboardCheck } from "lucide-react";
import { useTranslation } from "react-i18next";

import InvestigationStatistics from "../features/dashboard/components/InvestigationStatistics";
import QuickActions from "../features/dashboard/components/QuickActions";
import RecentInvestigations from "../features/dashboard/components/RecentInvestigations";
import { useAuth } from "../shared/auth/AuthContext";

function TeamWorkloadPanel() {
    const { t } = useTranslation();

    return (
        <section className="rounded-xl border border-[#DCE4EC] bg-white shadow-[0_6px_18px_rgba(36,59,83,0.05)]">
            <div className="border-b border-[#E9EEF3] px-5 py-4">
                <h2 className="text-sm font-semibold text-[#253A51]">
                    {t("dashboard.teamWorkload.title")}
                </h2>
                <p className="mt-1 text-xs text-[#64758A]">
                    {t("dashboard.teamWorkload.subtitle")}
                </p>
            </div>

            <div className="flex items-start gap-3 p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF4F8] text-[#607A96]">
                    <ClipboardCheck aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                    <p className="text-sm font-semibold text-[#2B3F56]">
                        {t("dashboard.teamWorkload.unavailableTitle")}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#64758A]">
                        {t("dashboard.teamWorkload.unavailableBody")}
                    </p>
                </div>
            </div>
        </section>
    );
}

function TodayFocusPanel() {
    const { t } = useTranslation();

    return (
        <section className="rounded-xl border border-[#DCE4EC] bg-white shadow-[0_6px_18px_rgba(36,59,83,0.05)]">
            <div className="border-b border-[#E9EEF3] px-5 py-4">
                <h2 className="text-sm font-semibold text-[#253A51]">
                    {t("dashboard.todayFocus.title")}
                </h2>
                <p className="mt-1 text-xs text-[#64758A]">
                    {t("dashboard.todayFocus.subtitle")}
                </p>
            </div>
            <div className="divide-y divide-[#EDF1F6] px-5">
                <div className="flex items-start gap-3 py-4">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EAF3FC] text-[#205F9E]">
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                    <p className="text-sm leading-5 text-[#52647A]">
                        {t("dashboard.todayFocus.reviewCase")}
                    </p>
                </div>
                <div className="flex items-start gap-3 py-4">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EAF3FC] text-[#205F9E]">
                        <Check aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                    <p className="text-sm leading-5 text-[#52647A]">
                        {t("dashboard.todayFocus.recordUpdate")}
                    </p>
                </div>
            </div>
        </section>
    );
}

function DashboardPage() {
    const { t } = useTranslation();
    const { currentUser, isLoadingUser } = useAuth();
    const isSupervisor = currentUser?.role === "supervisor";
    const isAgent = currentUser?.role === "agent";
    const canViewOrganizationDashboard = currentUser?.role !== "agent";
    const greeting = currentUser?.role === "supervisor"
        ? t("roles.supervisor")
        : currentUser?.full_name ?? t("roles.unknown");

    return (
        <main className="mx-auto w-full max-w-[1440px] px-5 py-6 sm:px-8 sm:py-8">
                    <section className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52749A]">
                                {t(isSupervisor ? "dashboard.supervisorWorkspace" : isAgent ? "dashboard.agentWorkspace" : "dashboard.generalWorkspace")}
                            </p>
                            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#172B42] sm:text-[28px]">
                                {t("dashboard.greeting", { name: greeting })}
                            </h1>
                            <p className="mt-1.5 max-w-2xl text-sm text-[#64758A]">
                                {t(isAgent ? "dashboard.agentOverviewSubtitle" : "dashboard.overviewSubtitle")}
                            </p>
                        </div>
                        <QuickActions />
                    </section>

                    {!isLoadingUser && currentUser && canViewOrganizationDashboard && (
                        <InvestigationStatistics />
                    )}

                    {!isLoadingUser && currentUser && (
                        <div className={`mt-4 grid grid-cols-1 gap-4 ${isSupervisor ? "xl:grid-cols-[1.55fr_1fr]" : ""}`}>
                            <RecentInvestigations />
                            {isSupervisor && <TeamWorkloadPanel />}
                        </div>
                    )}

                    {isSupervisor && <div className="mt-4"><TodayFocusPanel /></div>}

                    <footer className="mt-6 flex flex-col gap-1 text-[11px] text-[#8391A2] sm:flex-row sm:items-center sm:justify-between">
                        <span>{t(isAgent ? "dashboard.agentFooter" : isSupervisor ? "dashboard.footer" : "dashboard.generalFooter")}</span>
                        {currentUser?.organization_id && (
                            <span>{t("dashboard.organizationScoped")}</span>
                        )}
                    </footer>
        </main>
    );
}

export default DashboardPage;
