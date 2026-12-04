import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";

import BackButton from "../shared/components/BackButton";
import SearchInvestigations from "../features/investigation/components/SearchInvestigations";
import { useAuth } from "../shared/auth/AuthContext";
import { useUiText } from "../shared/i18n/useUiText";

function SearchInvestigationsPage() {
    const navigate = useNavigate();
    const { currentUser, isLoadingUser } = useAuth();
    const text = useUiText();

    const canSearchAllCases =
        currentUser?.role === "supervisor" ||
        currentUser?.role === "admin" ||
        currentUser?.role === "super_admin";

    useEffect(() => {
        if (!isLoadingUser && currentUser && !canSearchAllCases) {
            void navigate({
                to: "/dashboard",
                replace: true,
            });
        }
    }, [
        isLoadingUser,
        currentUser,
        canSearchAllCases,
        navigate,
    ]);

    if (isLoadingUser || !currentUser) {
        return (
            <main className="min-h-screen bg-slate-950 px-10 py-8">
                <div className="mx-auto max-w-7xl">
                    <p className="text-slate-400">
                        {text("Verifying access permissions...")}
                    </p>
                </div>
            </main>
        );
    }

    if (!canSearchAllCases) {
        return (
            <main className="min-h-screen bg-slate-950 px-10 py-8">
                <div className="mx-auto max-w-7xl">
                    <p className="text-slate-400">
                        {text("Redirecting to your dashboard...")}
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-slate-950 px-10 py-8">
            <div className="mx-auto max-w-7xl">
                <div className="mb-6">
                    <BackButton />
                </div>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white">
                        {text("Search Investigations")}
                    </h1>

                    <p className="mt-2 text-slate-400">
                        {text("Search and review investigation cases across your organisation, subject to your access permissions.")}
                    </p>
                </div>

                <SearchInvestigations />
            </div>
        </main>
    );
}

export default SearchInvestigationsPage;
