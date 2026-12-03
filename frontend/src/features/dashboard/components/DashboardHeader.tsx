import { Plus } from "lucide-react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../../shared/auth/AuthContext";
import LanguageSelector from "../../../shared/i18n/LanguageSelector";

function DashboardHeader() {
    const navigate = useNavigate();
    const pathname = useRouterState({
        select: (state) => state.location.pathname,
    });
    const { currentUser, logout } = useAuth();
    const { t } = useTranslation();

    function handleLogout(): void {
        logout();
        void navigate({
            to: "/",
            replace: true,
        });
    }

    const configuredEnvironment = import.meta.env.VITE_APP_ENV;
    const environmentKey =
        configuredEnvironment === "staging" ||
        configuredEnvironment === "development" ||
        configuredEnvironment === "production"
            ? configuredEnvironment
            : import.meta.env.DEV
              ? "development"
              : "production";
    const initials = currentUser?.full_name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase() ?? "AT";
    const currentPageKey = pathname === "/dashboard"
        ? "overview"
        : pathname === "/dashboard/new-investigation"
          ? "newInvestigation"
          : pathname.startsWith("/dashboard/investigations/")
            ? "investigationDetails"
            : pathname.startsWith("/dashboard/investigations")
              ? "investigations"
              : pathname.startsWith("/dashboard/search-investigations")
                ? "search"
                : pathname.startsWith("/dashboard/administration/customer")
                  ? "customerAdministration"
                  : pathname.startsWith("/dashboard/administration/organizations")
                    ? "organizationAdministration"
                    : pathname.startsWith("/dashboard/administration/users")
                      ? "userAdministration"
                      : pathname.startsWith("/dashboard/organizations")
                        ? "organizations"
                        : pathname.startsWith("/dashboard/exports")
                          ? "exports"
                          : pathname.startsWith("/dashboard/reports")
                            ? "reports"
                            : pathname.startsWith("/dashboard/analytics")
                              ? "analytics"
                              : "overview";

    return (
        <header className="flex min-h-12 items-center justify-between gap-4 border-b border-[#DCE4EC] bg-white px-4 py-2.5 sm:px-7">
            <p className="min-w-0 truncate text-xs text-[#64758A]">
                {t("dashboard.navigation.workspace")} <span className="px-1.5 text-[#A0ACB9]">/</span>
                <span className="font-medium text-[#1C2D42]">
                    {t(`dashboard.navigation.${currentPageKey}`)}
                </span>
            </p>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                {pathname !== "/dashboard" && (
                    <button
                        type="button"
                        onClick={() => {
                            void navigate({ to: "/dashboard/new-investigation" });
                        }}
                        className="hidden items-center gap-1.5 rounded-lg bg-[#2D78C7] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#205F9E] sm:inline-flex"
                    >
                        <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                        {t("dashboard.quickActions.startInvestigation.title")}
                    </button>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F6ED] px-2.5 py-1 text-[10px] font-semibold text-[#2C7A53]">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                    {t(`dashboard.systemStatus.${environmentKey}`)}
                </span>
                <LanguageSelector />
                <span aria-label={currentUser?.full_name} className="grid h-7 w-7 place-items-center rounded-full bg-[#EAF3FC] text-[10px] font-bold text-[#205F9E]">
                    {initials}
                </span>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-md border border-[#CCD8E4] px-2.5 py-1.5 text-[11px] font-medium text-[#40546D] transition-colors hover:bg-[#F3F6FA]"
                >
                    {t("auth.signOut")}
                </button>
            </div>
        </header>
    );
}

export default DashboardHeader;
