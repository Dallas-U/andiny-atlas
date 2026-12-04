import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { FolderSearch2, Search } from "lucide-react";

import StatusBadge from "../../../shared/components/StatusBadge";
import EmptyState from "../../../shared/components/EmptyState";
import {
    formatExactDate,
    formatRelativeDate,
} from "../../../shared/utils/date";
import { useUiText } from "../../../shared/i18n/useUiText";

import { getCases } from "../api/investigation.api";
import type {
    CaseQuery,
    CaseResponse,
    InvestigationStatus,
    PaginationMetadata,
} from "../types/investigation.types";

const PAGE_SIZE = 10;

interface SearchFilters {
    customer_name: string;
    phone_number: string;
    status: InvestigationStatus | "";
}

const EMPTY_FILTERS: SearchFilters = {
    customer_name: "",
    phone_number: "",
    status: "",
};

function SearchInvestigations() {
    const navigate = useNavigate();
    const text = useUiText();

    const [cases, setCases] = useState<CaseResponse[]>([]);
    const [metadata, setMetadata] =
        useState<PaginationMetadata | null>(null);

    const [filters, setFilters] =
        useState<SearchFilters>(EMPTY_FILTERS);

    const [appliedFilters, setAppliedFilters] =
        useState<SearchFilters>(EMPTY_FILTERS);

    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] =
        useState<string | null>(null);

    useEffect(() => {
        let isCurrentRequest = true;

        async function loadCases(): Promise<void> {
            setIsLoading(true);
            setErrorMessage(null);

            const query: CaseQuery = {
                page,
                page_size: PAGE_SIZE,
            };

            if (appliedFilters.customer_name.trim()) {
                query.customer_name =
                    appliedFilters.customer_name.trim();
            }

            if (appliedFilters.phone_number.trim()) {
                query.phone_number =
                    appliedFilters.phone_number.trim();
            }

            if (appliedFilters.status) {
                query.status = appliedFilters.status;
            }

            try {
                const response = await getCases(query);

                if (!isCurrentRequest) {
                    return;
                }

                setCases(response.items);
                setMetadata(response.metadata);
            } catch (error) {
                console.error(
                    "Failed to search investigations:",
                    error,
                );

                if (isCurrentRequest) {
                    setCases([]);
                    setMetadata(null);
                    setErrorMessage(
                        text("Unable to search investigations. Please try again."),
                    );
                }
            } finally {
                if (isCurrentRequest) {
                    setIsLoading(false);
                }
            }
        }

        void loadCases();

        return () => {
            isCurrentRequest = false;
        };
    }, [page, appliedFilters]);

    function handleSearch(
        event: React.FormEvent<HTMLFormElement>,
    ): void {
        event.preventDefault();
        setPage(1);
        setAppliedFilters({ ...filters });
    }

    function handleReset(): void {
        setFilters(EMPTY_FILTERS);
        setAppliedFilters(EMPTY_FILTERS);
        setPage(1);
    }

    function openInvestigation(caseId: string): void {
        void navigate({
            to: "/dashboard/investigations/$caseId",
            params: {
                caseId,
            },
        });
    }

    const totalPages = metadata?.total_pages ?? 0;
    const totalRecords = metadata?.total_records ?? 0;

    if (isLoading && cases.length === 0) {
        return (
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-slate-400">
                    {text("Loading organisation investigations...")}
                </p>
            </section>
        );
    }

    return (
        <section className="space-y-6">
            <form
                onSubmit={handleSearch}
                className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-white">
                        {text("Search and filter cases")}
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                        {text("Find investigations across your organisation.")}
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <div>
                        <label
                            htmlFor="search-customer"
                            className="mb-2 block text-sm font-medium text-slate-300"
                        >
                            {text("Customer name")}
                        </label>

                        <input
                            id="search-customer"
                            type="text"
                            value={filters.customer_name}
                            onChange={(event) =>
                                setFilters((current) => ({
                                    ...current,
                                    customer_name: event.target.value,
                                }))
                            }
                            placeholder={text("Enter customer name")}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="search-phone"
                            className="mb-2 block text-sm font-medium text-slate-300"
                        >
                            {text("Phone number")}
                        </label>

                        <input
                            id="search-phone"
                            type="text"
                            value={filters.phone_number}
                            onChange={(event) =>
                                setFilters((current) => ({
                                    ...current,
                                    phone_number: event.target.value,
                                }))
                            }
                            placeholder={text("Enter phone number")}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="search-status"
                            className="mb-2 block text-sm font-medium text-slate-300"
                        >
                            {text("Investigation status")}
                        </label>

                        <select
                            id="search-status"
                            value={filters.status}
                            onChange={(event) =>
                                setFilters((current) => ({
                                    ...current,
                                    status: event.target.value as
                                        | InvestigationStatus
                                        | "",
                                }))
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                        >
                            <option value="">{text("All statuses")}</option>
                            <option value="Resolved">{text("Resolved")}</option>
                            <option value="Waiting">{text("Waiting")}</option>
                            <option value="Technical Investigation">
                                {text("Technical Investigation")}
                            </option>
                            <option value="Escalated">{text("Escalated")}</option>
                        </select>
                    </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Search className="h-4 w-4" />
                        {text("Search investigations")}
                    </button>

                    <button
                        type="button"
                        onClick={handleReset}
                        disabled={isLoading}
                        className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {text("Clear filters")}
                    </button>
                </div>
            </form>

            {errorMessage && (
                <section className="rounded-xl border border-red-900 bg-slate-900 p-6">
                    <p className="text-red-400">{errorMessage}</p>
                </section>
            )}

            {!errorMessage && (
                <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-6 py-4">
                        <div>
                            <h2 className="text-lg font-semibold text-white">
                                {text("Organisation investigations")}
                            </h2>

                            <p className="mt-1 text-sm text-slate-400">
                                {text("Investigations available within your organisation's access permissions.")}
                            </p>
                        </div>

                        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                            {totalRecords} {text("records")}
                        </span>
                    </div>

                    {isLoading && (
                        <div className="px-6 py-3 text-sm text-slate-400">
                            {text("Updating results...")}
                        </div>
                    )}

                    {!isLoading && cases.length === 0 && (
                        <div className="p-6">
                            <EmptyState
                                title="No investigations found"
                                description="No cases match the current search criteria."
                                icon={
                                    <FolderSearch2 className="h-10 w-10" />
                                }
                            />
                        </div>
                    )}

                    {cases.length > 0 && (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-800">
                                <thead className="bg-slate-950/50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                                            {text("Customer")}
                                        </th>

                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                                            {text("Phone number")}
                                        </th>

                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                                            {text("Status")}
                                        </th>

                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                                            {text("Created")}
                                        </th>

                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                                            {text("Case ID")}
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-800">
                                    {cases.map((investigation) => (
                                        <tr
                                            key={investigation.case_id}
                                            onClick={() =>
                                                openInvestigation(
                                                    investigation.case_id,
                                                )
                                            }
                                            onKeyDown={(event) => {
                                                if (
                                                    event.key === "Enter" ||
                                                    event.key === " "
                                                ) {
                                                    event.preventDefault();
                                                    openInvestigation(
                                                        investigation.case_id,
                                                    );
                                                }
                                            }}
                                            tabIndex={0}
                                            role="link"
                                            className="cursor-pointer transition hover:bg-slate-800/60 focus:bg-slate-800/60 focus:outline-none"
                                        >
                                            <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-white">
                                                {investigation.customer_name}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-300">
                                                {investigation.phone_number}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4">
                                                <StatusBadge
                                                    status={investigation.result.status}
                                                />
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-300">
                                                <time
                                                    dateTime={investigation.timestamp}
                                                    title={formatExactDate(
                                                        investigation.timestamp,
                                                    )}
                                                >
                                                    {formatRelativeDate(
                                                        investigation.timestamp,
                                                    )}
                                                </time>
                                            </td>

                                            <td className="max-w-xs truncate px-6 py-4 text-sm text-slate-400">
                                                {investigation.case_id}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {totalPages > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-6 py-4">
                            <p className="text-sm text-slate-400">
                                {text("Page {{page}} of {{totalPages}}", { page, totalPages })}
                            </p>

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(1, current - 1),
                                        )
                                    }
                                    disabled={page <= 1 || isLoading}
                                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {text("Previous")}
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.min(
                                                totalPages,
                                                current + 1,
                                            ),
                                        )
                                    }
                                    disabled={
                                        page >= totalPages || isLoading
                                    }
                                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {text("Next")}
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            )}
        </section>
    );
}

export default SearchInvestigations;
