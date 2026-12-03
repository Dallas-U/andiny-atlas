import {
    Outlet,
    createRootRouteWithContext,
    createRoute,
    createRouter,
    redirect,
} from "@tanstack/react-router";
import type { ReactElement } from "react";

import AuthLayout from "../../layouts/AuthLayout";
import AppLayout from "../../layouts/AppLayout";
import DashboardPage from "../../pages/DashboardPage";
import LoginPage from "../../pages/LoginPage";
import InvestigationsPage from "../../pages/InvestigationsPage";
import SearchInvestigationsPage from "../../pages/SearchInvestigationsPage";
import ReportsPage from "../../features/reports/pages/ReportsPage";
import NewInvestigationPage from "../../pages/NewInvestigationPage";
import AnalyticsPage from "../../features/analytics/pages/AnalyticsPage";
import InvestigationDetailsPage from "../../pages/InvestigationDetailsPage";
import ExportCenterPage from "../../features/exports/pages/ExportCenterPage";
import OrganizationsPage from "../../features/organizations/pages/OrganizationsPage";
import CustomerAdministrationPage from "../../features/customerAdministration/pages/CustomerAdministrationPage";
import OrganizationAdministrationPage from "../../features/organizations/pages/OrganizationAdministrationPage";
import UserAdministrationPage from "../../features/administration/pages/UserAdministrationPage";

interface RouterAuthContext {
    isAuthenticated: boolean;
}

interface RouterContext {
    auth: RouterAuthContext;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
    component: RootComponent,
});

function RootComponent() {
    return <Outlet />;
}

const authLayoutRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: "auth",
    component: AuthLayoutRoute,
});

function AuthLayoutRoute() {
    return (
        <AuthLayout>
            <Outlet />
        </AuthLayout>
    );
}

function withAppLayout(Page: () => ReactElement) {
    function AppLayoutPage() {
        return (
            <AppLayout>
                <Page />
            </AppLayout>
        );
    }

    return AppLayoutPage;
}

const loginRoute = createRoute({
    getParentRoute: () => authLayoutRoute,
    path: "/",
    beforeLoad: ({ context }) => {
        if (context.auth.isAuthenticated) {
            throw redirect({
                to: "/dashboard",
                replace: true,
            });
        }
    },
    component: LoginPage,
});

const dashboardRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(DashboardPage),
});

const newInvestigationRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/new-investigation",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(NewInvestigationPage),
});

const investigationsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/investigations",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(InvestigationsPage),
});

const searchInvestigationsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/search-investigations",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
            });
        }
    },
    component: withAppLayout(SearchInvestigationsPage),
});

const investigationDetailsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/investigations/$caseId",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(InvestigationDetailsPage),
});

const reportsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/reports",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(ReportsPage),
});

const analyticsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/analytics",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(AnalyticsPage),
});

const organizationsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/organizations",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(OrganizationsPage),
});

const exportsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/exports",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(ExportCenterPage),
});

const userAdministrationRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/administration/users",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(UserAdministrationPage),
});

const customerAdministrationRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/administration/customer",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(CustomerAdministrationPage),
});

const organizationAdministrationRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/dashboard/administration/organizations",
    beforeLoad: ({ context }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({
                to: "/",
                replace: true,
            });
        }
    },
    component: withAppLayout(OrganizationAdministrationPage),
});

const routeTree = rootRoute.addChildren([
    authLayoutRoute.addChildren([loginRoute]),
    dashboardRoute,
    newInvestigationRoute,
    investigationsRoute,
    searchInvestigationsRoute,
    investigationDetailsRoute,
    reportsRoute,
    analyticsRoute,
    organizationsRoute,
    exportsRoute,
    userAdministrationRoute,
    customerAdministrationRoute,
    organizationAdministrationRoute,
]);

export const router = createRouter({
    routeTree,
    context: {
        auth: undefined!,
    },
});

declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}
