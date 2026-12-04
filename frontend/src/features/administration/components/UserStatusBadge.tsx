import { useUiText } from "../../../shared/i18n/useUiText";

interface UserStatusBadgeProps {
    isActive: boolean;
}

function UserStatusBadge({
    isActive,
}: UserStatusBadgeProps) {
    const text = useUiText();
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${isActive
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-slate-700 text-slate-400"
                }`}
        >
            {isActive ? text("Active") : text("Inactive")}
        </span>
    );
}

export default UserStatusBadge;
