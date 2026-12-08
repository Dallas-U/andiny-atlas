import { ArrowUpRight, FileSearch, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { getCases, getMyCases } from "../../investigation/api/investigation.api";
import type {
    CaseResponse,
    InvestigationStatus,
} from "../../investigation/types/investigation.types";
import { useAuth } from "../../../shared/auth/AuthContext";
import {
    formatExactDate,
    formatRelativeDate,
} from "../../../shared/utils/date";
import { useUiText } from "../../../shared/i18n/useUiText";

const statusStyles: Record<InvestigationStatus, string> = {
    Resolved: "bg-[#E8F6ED] text-[#2C7A53]",
    Waiting: "bg-[#FFF4DE] text-[#9D6718]",
    "Technical Investigation": "bg-[#EAF3FC] text-[#205F9E]",
    Escalated: "bg-[#FFEDED] text-[#B74E56]",
};

function RecentInvestigations() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const text = useUiText();
    const { currentUser, isLoadingUser } = useAuth();
    const organizationId = currentUser?.organization_id;
    const isAgent = currentUser?.role === "agent";
    const [investigations, setInvestigations] = useState<CaseResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        if (isLoadingUser || !currentUser) {
            return;
        }

        let isMounted = true;

        async function loadRecentInvestigations(): Promise<void> {
            try {
                const query = {
                    page: 1,
                    page_size: 5,
                    sort_by: "timestamp",
                    sort_order: "desc",
                } as const;
                const response = isAgent
                    ? await getMyCases(query)
                    : await getCases({ ...query, organization_id: organizationId ?? undefined });

                if (isMounted) {
                    setInvestigations(response.items);
                    setHasError(false);
                }
            } catch (error) {
                console.error("Failed to load organisation investigations:", error);
                if (isMounted) {
                    setHasError(true);
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        }

        void loadRecentInvestigations();
        return () => {
            isMounted = false;
        };
    }, [currentUser, isAgent, isLoadingUser, organizationId]);

    function openInvestigation(caseId: string): void {
        void navigate({
            to: "/dashboard/investigations/$caseId",
            params: { caseId },
        });
    }

    return (
        <section className="min-w-0 rounded-xl border border-[#DCE4EC] bg-white shadow-[0_6px_18px_rgba(36,59,83,0.05)]">
            <div className="flex items-start justify-between gap-3 border-b border-[#E9EEF3] px-4 py-3.5 sm:px-5">
                <div>
                    <h2 className="text-sm font-semibold text-[#253A51]">
                        {t(isAgent ? "dashboard.recentInvestigations.myCasesTitle" : "dashboard.attention.title")}
                    </h2>
                    <p className="mt-1 text-xs text-[#64758A]">
                        {t(isAgent ? "dashboard.recentInvestigations.myCasesSubtitle" : "dashboard.attention.subtitle")}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        void navigate({ to: "/dashboard/investigations" });
                    }}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#205F9E] hover:underline"
                >
                    {t(isAgent ? "dashboard.recentInvestigations.viewMyCases" : "dashboard.recentInvestigations.viewAll")}
                    <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
            </div>

            {isLoading && (
                <div aria-live="polite" className="flex items-center gap-2 px-5 py-8 text-sm text-[#64758A]">
                    <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin text-[#2D78C7]" />
                    {t("dashboard.recentInvestigations.loading")}
                </div>
            )}

            {!isLoading && hasError && (
                <div role="alert" className="px-5 py-6 text-sm text-[#9E434B]">
                    {t("dashboard.recentInvestigations.loadError")}
                </div>
            )}

            {!isLoading && !hasError && investigations.length === 0 && (
                <div className="flex items-start gap-3 px-5 py-6">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#EFF4F8] text-[#607A96]">
                        <FileSearch aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div>
                        <p className="text-sm font-semibold text-[#2B3F56]">
                            {t(isAgent ? "dashboard.recentInvestigations.myCasesEmptyTitle" : "dashboard.recentInvestigations.emptyTitle")}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#64758A]">
                            {t(isAgent ? "dashboard.recentInvestigations.myCasesEmptyDescription" : "dashboard.recentInvestigations.emptyDescription")}
                        </p>
                    </div>
                </div>
            )}

            {!isLoading && !hasError && investigations.length > 0 && (
                <div className="divide-y divide-[#EDF1F6]">
                    {investigations.map((investigation) => (
                        <button
                            key={investigation.case_id}
                            type="button"
                            onClick={() => openInvestigation(investigation.case_id)}
                            className="group w-full px-4 py-4 text-left transition-colors hover:bg-[#F8FAFC] sm:px-5"
                        >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-semibold text-[#21374F] group-hover:text-[#205F9E]">
                                            {investigation.customer_name}
                                        </span>
                                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-semibold ${statusStyles[investigation.result.status]}`}>
                                            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                                            {text(investigation.result.status)}
                                        </span>
                                    </div>
                                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#64758A]">
                                        {text(investigation.result.next_action || investigation.result.reason)}
                                    </p>
                                    <p className="mt-1 text-[11px] text-[#8391A2]">
                                        {t("dashboard.recentInvestigations.case")} {investigation.case_id}
                                    </p>
                                </div>
                                <time
                                    dateTime={investigation.timestamp}
                                    title={formatExactDate(investigation.timestamp)}
                                    className="shrink-0 text-xs text-[#64758A]"
                                >
                                    {formatRelativeDate(investigation.timestamp)}
                                </time>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
}

export default RecentInvestigations;
