import type { ReactNode } from "react";
import { useUiText } from "../i18n/useUiText";

interface EmptyStateProps {
    title: string;
    description: string;
    icon?: ReactNode;
}

function EmptyState({
    title,
    description,
    icon,
}: EmptyStateProps) {
    const text = useUiText();

    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900 px-8 py-14 text-center">
            {icon && (
                <div className="mb-4 text-slate-500">
                    {icon}
                </div>
            )}

            <h3 className="text-lg font-semibold text-white">
                {text(title)}
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
                {text(description)}
            </p>
        </div>
    );
}

export default EmptyState;
