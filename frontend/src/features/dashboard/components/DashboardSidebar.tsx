import {
    BarChart3,
    ClipboardList,
    LayoutDashboard,
    Search,
} from "lucide-react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../../shared/auth/AuthContext";

const navigationItems = [
    {
        labelKey: "dashboard.navigation.overview",
        to: "/dashboard",
        icon: LayoutDashboard,
        exact: true,
    },
    {
        labelKey: "dashboard.navigation.investigations",
        to: "/dashboard/investigations",
        icon: ClipboardList,
        exact: false,
    },
    {
        labelKey: "dashboard.navigation.search",
        to: "/dashboard/search-investigations",
        icon: Search,
        exact: false,
    },
    {
        labelKey: "dashboard.navigation.reports",
        to: "/dashboard/reports",
        icon: BarChart3,
        exact: false,
    },
    {
        labelKey: "dashboard.navigation.analytics",
        to: "/dashboard/analytics",
        icon: BarChart3,
        exact: false,
    },
] as const;

function DashboardSidebar() {
    const navigate = useNavigate();
    const pathname = useRouterState({
        select: (state) => state.location.pathname,
    });
    const { currentUser } = useAuth();
    const { t } = useTranslation();

    const roleLabelKey = currentUser?.role === "super_admin"
        ? "roles.superAdmin"
        : currentUser?.role === "admin"
          ? "roles.admin"
          : currentUser?.role === "supervisor"
            ? "roles.supervisor"
            : currentUser?.role === "agent"
              ? "roles.agent"
              : "roles.unknown";

    return (
        <aside className="flex flex-col gap-8 bg-[#1B293A] px-3 py-5 text-[#E6EDF5] lg:min-h-screen lg:border-r lg:border-[#2A3B50]">
            <div className="flex items-center gap-2.5 px-2">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#60A9ED] text-sm font-bold text-[#10243A]">
                    A
                </span>
                <span className="min-w-0">
                    <span className="block text-[11px] font-bold tracking-[0.08em] text-white">
                        ANDINY ATLAS
                    </span>
                    <span className="mt-0.5 block text-[10px] tracking-[0.1em] text-[#9AADC1]">
                        {t("dashboard.navigation.platform")}
                    </span>
                </span>
            </div>

            <div>
                <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#9AADC1]">
                    {t("dashboard.navigation.workspace")}
                </p>
                <nav aria-label={t("dashboard.navigation.workspace")} className="flex gap-1 overflow-x-auto lg:grid lg:overflow-visible">
                    {navigationItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = item.exact
                            ? pathname === item.to
                            : pathname === item.to || pathname.startsWith(`${item.to}/`);

                        return (
                            <button
                                key={item.to}
                                type="button"
                                aria-current={isActive ? "page" : undefined}
                                className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors lg:w-full ${isActive ? "bg-[#2A4059] text-white shadow-[inset_2px_0_#6EB5FB]" : "text-[#D2DEEB] hover:bg-[#22364D]"}`}
                                onClick={() => {
                                    void navigate({
                                        to: item.to,
                                    });
                                }}
                            >
                                <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-[#ACC0D5]" />
                                <span>{t(item.labelKey)}</span>
                            </button>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-auto hidden border-t border-[#35475C] px-2 pt-3 text-[11px] leading-5 text-[#9AADC1] lg:block">
                <span className="block truncate font-semibold text-[#EDF3F9]">
                    {currentUser?.full_name ?? t("roles.unknown")}
                </span>
                <span>{t(roleLabelKey)}</span>
            </div>
        </aside>
    );
}

export default DashboardSidebar;
