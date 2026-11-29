import React, { createContext, useMemo } from "react";
import { CAPTIONS, CaptionParams, CaptionSet, PluralCaption } from "@/src/constants/captions";

type CaptionsContextValue = {
    captions: CaptionSet,
    categoryName: (key: string) => string,
};

const isDevelopment = process.env.NODE_ENV !== "production";

const PLACEHOLDER_PATTERN = /\{(\w+)\}/g;

const CAPTION_SLOT = "\u0000";

export const formatCaption = (caption: string | PluralCaption, params?: CaptionParams): string => {
    const template = typeof caption === "string"
        ? caption
        : params?.count === 1 ? caption.one : caption.other;
    return template.replace(PLACEHOLDER_PATTERN, (match, name: string) => {
        if (params && Object.prototype.hasOwnProperty.call(params, name)) {
            return String(params[name]);
        }
        if (isDevelopment) {
            console.warn(`Missing caption param "${name}" in "${template}"`);
        }
        return match;
    });
};

export const formatCaptionAround = (caption: string | PluralCaption, slotName: string, params?: CaptionParams): [string, string] => {
    const text = formatCaption(caption, { ...params, [slotName]: CAPTION_SLOT });
    const index = text.indexOf(CAPTION_SLOT);
    return index === -1 ? [text, ""] : [text.slice(0, index), text.slice(index + CAPTION_SLOT.length)];
};

const createCaptionsValue = (captions: CaptionSet): CaptionsContextValue => {
    const categories: Record<string, string> = captions.categories;
    const categoryName = (key: string) =>
        Object.prototype.hasOwnProperty.call(categories, key) ? categories[key] : key;
    return { captions, categoryName };
};

export const CaptionsContext = createContext<CaptionsContextValue>(createCaptionsValue(CAPTIONS));

export function CaptionsProvider({ children, captions = CAPTIONS }: { children: React.ReactNode, captions?: CaptionSet }) {
    const value = useMemo(() => createCaptionsValue(captions), [captions]);
    return <CaptionsContext.Provider value={value}>{children}</CaptionsContext.Provider>;
}
