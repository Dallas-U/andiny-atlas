import { Plus, Search } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../shared/auth/AuthContext";

function QuickActions() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { currentUser } = useAuth();
    const canSearchOrganizationCases = currentUser?.role !== "agent";

    return (
        <div className="flex flex-wrap gap-2" aria-label={t("dashboard.quickActions.title")}>
            {canSearchOrganizationCases && <button
                type="button"
                onClick={() => {
                    void navigate({ to: "/dashboard/search-investigations" });
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-[#CCD8E4] bg-white px-3 py-2 text-xs font-semibold text-[#2D4057] shadow-sm transition-colors hover:bg-[#F8FAFC]"
            >
                <Search aria-hidden="true" className="h-4 w-4 text-[#52749A]" />
                {t("dashboard.quickActions.searchInvestigations.title")}
            </button>}
            <button
                type="button"
                onClick={() => {
                    void navigate({ to: "/dashboard/new-investigation" });
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-[#2D78C7] bg-[#2D78C7] px-3 py-2 text-xs font-semibold text-white shadow-[0_4px_10px_rgba(45,120,199,0.18)] transition-colors hover:bg-[#205F9E]"
            >
                <Plus aria-hidden="true" className="h-4 w-4" />
                {t("dashboard.quickActions.startInvestigation.title")}
            </button>
        </div>
    );
}

export default QuickActions;
