import {
    BarChart3,
    Building2,
    ClipboardList,
    Download,
    FileBarChart2,
    LayoutDashboard,
    Search,
    Settings2,
    Users,
} from "lucide-react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../../shared/auth/AuthContext";

const navigationGroups = [
    {
        labelKey: "dashboard.navigation.workspace",
        items: [
            { labelKey: "dashboard.navigation.overview", to: "/dashboard", icon: LayoutDashboard, exact: true },
            { labelKey: "dashboard.navigation.investigations", to: "/dashboard/investigations", icon: ClipboardList },
            { labelKey: "dashboard.navigation.search", to: "/dashboard/search-investigations", icon: Search, roles: ["supervisor", "admin", "super_admin"] },
        ],
    },
    {
        labelKey: "dashboard.navigation.insights",
        items: [
            { labelKey: "dashboard.navigation.reports", to: "/dashboard/reports", icon: FileBarChart2 },
            { labelKey: "dashboard.navigation.analytics", to: "/dashboard/analytics", icon: BarChart3 },
            { labelKey: "dashboard.navigation.organizations", to: "/dashboard/organizations", icon: Building2, roles: ["super_admin"] },
            { labelKey: "dashboard.navigation.exports", to: "/dashboard/exports", icon: Download, roles: ["supervisor", "admin", "super_admin"] },
        ],
    },
    {
        labelKey: "dashboard.navigation.administration",
        items: [
            { labelKey: "dashboard.navigation.customerAdministration", to: "/dashboard/administration/customer", icon: Settings2, roles: ["supervisor", "admin"] },
            { labelKey: "dashboard.navigation.organizationAdministration", to: "/dashboard/administration/organizations", icon: Building2, roles: ["super_admin"] },
            { labelKey: "dashboard.navigation.userAdministration", to: "/dashboard/administration/users", icon: Users, roles: ["super_admin"] },
        ],
    },
] as const;

function DashboardSidebar() {
    const navigate = useNavigate();
    const pathname = useRouterState({
        select: (state) => state.location.pathname,
    });
    const { currentUser } = useAuth();
    const { t } = useTranslation();
    const role = currentUser?.role ?? "";

    const roleLabelKey = role === "super_admin"
        ? "roles.superAdmin"
        : role === "admin"
          ? "roles.admin"
          : role === "supervisor"
            ? "roles.supervisor"
            : role === "agent"
              ? "roles.agent"
              : "roles.unknown";

    return (
        <aside className="atlas-sidebar flex max-h-[46vh] flex-col gap-5 overflow-y-auto bg-[#1B293A] px-3 py-4 text-[#E6EDF5] lg:sticky lg:top-0 lg:max-h-screen lg:h-screen lg:border-r lg:border-[#2A3B50] lg:px-3.5 lg:py-5">
            <div className="flex shrink-0 items-center gap-2.5 px-2">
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

            <nav aria-label={t("dashboard.navigation.mainNavigation")} className="grid gap-4">
                {navigationGroups.map((group) => {
                    const visibleItems = group.items.filter((item) =>
                        !("roles" in item) || (item.roles as readonly string[]).includes(role),
                    );

                    if (visibleItems.length === 0) return null;

                    return (
                        <div key={group.labelKey}>
                            <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#9AADC1]">
                                {t(group.labelKey)}
                            </p>
                            <div className="flex gap-1 overflow-x-auto lg:grid lg:overflow-visible">
                                {visibleItems.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = "exact" in item && item.exact
                                        ? pathname === item.to
                                        : pathname === item.to || pathname.startsWith(`${item.to}/`);

                                    return (
                                        <button
                                            key={item.to}
                                            type="button"
                                            aria-current={isActive ? "page" : undefined}
                                            className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors lg:w-full ${isActive ? "bg-[#2A4059] text-white shadow-[inset_2px_0_#6EB5FB]" : "text-[#D2DEEB] hover:bg-[#22364D]"}`}
                                            onClick={() => {
                                                void navigate({ to: item.to });
                                            }}
                                        >
                                            <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-[#ACC0D5]" />
                                            <span>{t(item.labelKey)}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </nav>

            <div className="mt-auto hidden shrink-0 border-t border-[#35475C] px-2 pt-3 text-[11px] leading-5 text-[#9AADC1] lg:block">
                <span className="block truncate font-semibold text-[#EDF3F9]">
                    {currentUser?.full_name ?? t("roles.unknown")}
                </span>
                <span>{t(roleLabelKey)}</span>
            </div>
        </aside>
    );
}

export default DashboardSidebar;
