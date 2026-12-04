import {
    AlertTriangle,
    CheckCircle2,
    Gauge,
    ListChecks,
    Percent,
} from "lucide-react";

import StatCard from "../../../shared/components/StatCard";
import { useUiText } from "../../../shared/i18n/useUiText";

import type {
    AnalyticsKpis,
} from "../types/analytics.types";

interface AnalyticsOverviewCardsProps {
    kpis: AnalyticsKpis;
}

function AnalyticsOverviewCards({
    kpis,
}: AnalyticsOverviewCardsProps) {
    const text = useUiText();
    return (
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
                title={text("Total investigations")}
                value={kpis.total_cases}
                description={text("Investigations created in the selected period.")}
                icon={
                    <ListChecks className="h-6 w-6 text-slate-300" />
                }
            />

            <StatCard
                title={text("Resolved")}
                value={kpis.resolved_cases}
                description={text("Cases currently marked as resolved.")}
                icon={
                    <CheckCircle2 className="h-6 w-6 text-green-300" />
                }
            />

            <StatCard
                title={text("Escalated")}
                value={kpis.escalated_cases}
                description={text("Cases requiring higher-level attention.")}
                icon={
                    <AlertTriangle className="h-6 w-6 text-red-300" />
                }
            />

            <StatCard
                title={text("Resolution rate")}
                value={kpis.resolution_rate}
                description={text("Resolved investigations as a percentage of total cases.")}
                icon={
                    <Percent className="h-6 w-6 text-blue-300" />
                }
            />

            <StatCard
                title={text("Escalation rate")}
                value={kpis.escalation_rate}
                description={text("Escalated investigations as a percentage of total cases.")}
                icon={
                    <Gauge className="h-6 w-6 text-amber-300" />
                }
            />
        </section>
    );
}

export default AnalyticsOverviewCards;
