import { useCallback } from "react";
import { useTranslation } from "react-i18next";

type UiTextCatalog = Record<string, string>;
type UiTextValues = Record<string, string | number>;

export function useUiText() {
    const { i18n } = useTranslation();
    const language = i18n.resolvedLanguage ?? i18n.language;
    const catalog = i18n.getResource(
        language,
        "translation",
        "uiText",
    ) as UiTextCatalog | undefined;

    return useCallback(
        (source: string, values?: UiTextValues) => {
            let message = catalog?.[source] ?? source;
            for (const [key, value] of Object.entries(values ?? {})) {
                message = message.replaceAll(`{{${key}}}`, String(value));
            }
            return message;
        },
        [catalog],
    );
}
