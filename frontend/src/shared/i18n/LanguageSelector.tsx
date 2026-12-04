import type { ChangeEvent } from "react";
import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useUiText } from "./useUiText";

const languages = [
    {
        code: "en",
        label: "English",
    },
    {
        code: "fr",
        label: "Français",
    },
    {
        code: "es",
        label: "Español",
    },
] as const;

function LanguageSelector() {
    const { i18n } = useTranslation();
    const text = useUiText();

    function handleLanguageChange(
        event: ChangeEvent<HTMLSelectElement>,
    ) {
        void i18n.changeLanguage(
            event.target.value,
        );
    }

    return (
        <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE4EC] bg-white">
                <Languages aria-hidden="true" className="h-4 w-4 text-[#52749A]" />
            </div>

            <select
                value={i18n.language}
                onChange={handleLanguageChange}
                aria-label={text("Select language")}
                className="rounded-lg border border-[#DCE4EC] bg-white px-2.5 py-1.5 text-xs text-[#2D4057] outline-none transition hover:border-[#AFC1D3] focus:border-[#2D78C7]"
            >
                {languages.map((language) => (
                    <option
                        key={language.code}
                        value={language.code}
                    >
                        {language.label}
                    </option>
                ))}
            </select>
        </div>
    );
}

export default LanguageSelector;
