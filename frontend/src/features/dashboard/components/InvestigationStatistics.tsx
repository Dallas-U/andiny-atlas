import {
    AlertTriangle,
    CheckCircle2,
    Clock3,
    Files,
    LoaderCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { getStatistics } from "../../investigation/api/investigation.api";
import type { Statistics } from "../../investigation/types/investigation.types";

function InvestigationStatistics() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [statistics, setStatistics] = useState<Statistics | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        let isMounted = true;

        async function loadStatistics(): Promise<void> {
            try {
                const response = await getStatistics();
                if (isMounted) {
                    setStatistics(response);
                    setHasError(false);
                }
            } catch (error) {
                console.error("Failed to load investigation statistics:", error);
                if (isMounted) {
                    setHasError(true);
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        }

        void loadStatistics();
        return () => {
            isMounted = false;
        };
    }, []);

    const activeCases = statistics
        ? Math.max(0, statistics.total_cases - statistics.resolved_cases)
        : 0;

    const metrics = [
        {
            label: t("dashboard.statistics.inProgress"),
            value: activeCases,
            note: t("dashboard.statistics.activeDescription"),
            icon: Files,
            iconClass: "bg-[#EAF3FC] text-[#286FC2]",
            valueClass: "text-[#233C57]",
        },
        {
            label: t("dashboard.statistics.waiting"),
            value: statistics?.pending_cases ?? 0,
            note: t("dashboard.statistics.waitingDescription"),
            icon: Clock3,
            iconClass: "bg-[#FFF4DE] text-[#9D6718]",
            valueClass: "text-[#9D6718]",
        },
        {
            label: t("dashboard.statistics.escalated"),
            value: statistics?.escalated_cases ?? 0,
            note: t("dashboard.statistics.escalatedDescription"),
            icon: AlertTriangle,
            iconClass: "bg-[#FFEDED] text-[#B74E56]",
            valueClass: "text-[#B74E56]",
        },
        {
            label: t("dashboard.statistics.resolved"),
            value: statistics?.resolved_cases ?? 0,
            note: t("dashboard.statistics.resolvedDescription"),
            icon: CheckCircle2,
            iconClass: "bg-[#E8F6ED] text-[#2C7A53]",
            valueClass: "text-[#2C7A53]",
        },
    ];

    return (
        <section aria-labelledby="dashboard-statistics-heading">
            <h2 id="dashboard-statistics-heading" className="sr-only">
                {t("dashboard.statistics.title")}
            </h2>

            {!isLoading && !hasError && (statistics?.pending_cases ?? 0) > 0 && (
                <div className="mb-3 flex flex-col gap-2 rounded-lg border border-[#C9DDEF] bg-gradient-to-r from-[#EEF6FD] to-[#F8FBFE] px-3.5 py-3 text-sm text-[#405A75] sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        <strong className="font-semibold text-[#203C59]">
                            {t("dashboard.statistics.pendingAlert", {
                                count: statistics?.pending_cases,
                            })}
                        </strong>{" "}
                        {t("dashboard.statistics.pendingAlertDescription")}
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            void navigate({ to: "/dashboard/search-investigations" });
                        }}
                        className="shrink-0 text-left text-xs font-semibold text-[#205F9E] hover:underline sm:text-right"
                    >
                        {t("dashboard.statistics.openCases")} <span aria-hidden="true">→</span>
                    </button>
                </div>
            )}

            {hasError && !isLoading && (
                <div role="alert" className="mb-3 rounded-lg border border-[#E9CBCD] bg-[#FFF5F5] px-4 py-3 text-sm text-[#9E434B]">
                    {t("dashboard.statistics.loadError")}
                </div>
            )}

            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {metrics.map((metric) => {
                    const Icon = metric.icon;
                    return (
                        <article
                            key={metric.label}
                            aria-busy={isLoading}
                            className="rounded-xl border border-[#DCE4EC] bg-white p-3.5 shadow-[0_6px_18px_rgba(36,59,83,0.05)] sm:p-4"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <h3 className="text-xs font-medium text-[#52647B]">
                                    {metric.label}
                                </h3>
                                <span className={`grid h-7 w-7 place-items-center rounded-lg ${metric.iconClass}`}>
                                    {isLoading
                                        ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                                        : <Icon aria-hidden="true" className="h-4 w-4" />}
                                </span>
                            </div>
                            <p className={`mt-2 text-2xl font-semibold tracking-tight ${metric.valueClass}`}>
                                {isLoading ? "—" : hasError ? "—" : metric.value}
                            </p>
                            <p className="mt-1 text-[11px] leading-4 text-[#8391A2]">
                                {metric.note}
                            </p>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}

export default InvestigationStatistics;