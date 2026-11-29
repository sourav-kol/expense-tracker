import { FormEvent, useEffect, useMemo, useRef, useState, KeyboardEvent, RefObject } from "react";
import { Plus, X } from "lucide-react";
import { Budget, BudgetItem } from "@/src/types";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/src/components/ui/Drawer";
import { Button } from "@/src/components/ui/Button";
import { CategoryDot } from "@/src/components/expense/CategoryTag";
import { CATEGORY_KEYS } from "@/src/constants/appConstants";
import { BILLING_CONFIG } from "@/src/helper/billingHelper";
import { MAX_BUDGET_AMOUNT } from "@/src/helper/budgetHelper";
import { CURRENCY_SYMBOL, formatCurrency } from "@/src/helper/stringHelper";
import { formatDateRange } from "@/src/helper/dateTimeHelper";
import { cn } from "@/src/lib/utils";
import { CaptionSet } from "@/src/constants/captions";
import { useCaptions } from "@/src/hooks/useCaptions";
import { formatCaption } from "@/src/context/CaptionsContext";

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;
const DEFAULT_CATEGORIES = BILLING_CONFIG.defaultBudgetCategories;
const NEW_CATEGORY_AMOUNT = BILLING_CONFIG.newCategoryBudgetAmount;

type BudgetDraftRow = {
    category: string,
    amount: string,
    isDefault: boolean,
}

type RowHint = { text: string, accent: boolean };

type Props = {
    open: boolean,
    onClose: () => void,
    rangeStart: Date,
    rangeEnd: Date,
    budget: Budget | null,
    previous: Budget | null,
    lastCycleKey: string,
    onSave: (items: BudgetItem[]) => Promise<void>,
}

const saveErrorMessage = (err: any, captions: CaptionSet) =>
    err?.response?.status === 400 ? captions.budget.invalidAmountsError : captions.budget.saveFailedError;

const isDefaultCategory = (category: string) => DEFAULT_CATEGORIES.includes(category);

const buildInitialRows = (budget: Budget | null, previous: Budget | null): BudgetDraftRow[] => {
    if (budget?.items?.length) {
        return budget.items.map(item => ({
            category: item.category,
            amount: String(item.amount),
            isDefault: isDefaultCategory(item.category),
        }));
    }
    const previousItems = previous?.items ?? [];
    return DEFAULT_CATEGORIES.map(category => {
        const match = previousItems.find(item => item.category === category);
        return { category, amount: match ? String(match.amount) : "", isDefault: true };
    });
};

const validateAmount = (value: string, captions: CaptionSet): string | null => {
    if (!AMOUNT_PATTERN.test(value)) {
        return captions.budget.amountFormatError;
    }
    const amount = Number(value);
    if (amount <= 0) {
        return formatCaption(captions.budget.amountMinError, { amount: formatCurrency(0) });
    }
    if (amount > MAX_BUDGET_AMOUNT) {
        return formatCaption(captions.budget.amountMaxError, { amount: formatCurrency(MAX_BUDGET_AMOUNT) });
    }
    return null;
};

type AmountsValidation = {
    items: BudgetItem[],
    rowErrors: Record<string, string>,
    formError: string | null,
    firstInvalidCategory: string | null,
};

const validateAmounts = (rows: BudgetDraftRow[], captions: CaptionSet): AmountsValidation => {
    const filled = rows
        .map(row => ({ category: row.category, amount: row.amount.trim() }))
        .filter(row => row.amount !== "");

    if (filled.length === 0) {
        return { items: [], rowErrors: {}, formError: captions.budget.noAmountsError, firstInvalidCategory: null };
    }

    const rowErrors: Record<string, string> = {};
    for (const row of filled) {
        const error = validateAmount(row.amount, captions);
        if (error) rowErrors[row.category] = error;
    }
    return {
        items: filled.map(row => ({ category: row.category, amount: Number(row.amount) })),
        rowErrors,
        formError: null,
        firstInvalidCategory: filled.find(row => rowErrors[row.category])?.category ?? null,
    };
};

const toTotal = (amounts: string[]) => amounts.reduce((sum, value) => {
    const trimmed = value.trim();
    return trimmed && AMOUNT_PATTERN.test(trimmed) ? sum + Number(trimmed) : sum;
}, 0);

export default function BudgetSheet({ open, onClose, rangeStart, rangeEnd, budget, previous, lastCycleKey, onSave }: Props) {
    const { captions, categoryName } = useCaptions();
    const [rows, setRows] = useState<BudgetDraftRow[]>(() => buildInitialRows(budget, previous));
    const [freshlyAdded, setFreshlyAdded] = useState<Set<string>>(() => new Set());
    const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [focusCategory, setFocusCategory] = useState<string | null>(null);

    const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
    const addButtonRef = useRef<HTMLButtonElement | null>(null);

    const isEditing = Boolean(budget?.items?.length);
    const previousIsLastCycle = previous?.periodKey === lastCycleKey;
    const previousAmounts = useMemo(
        () => new Map((previous?.items ?? []).map(item => [item.category, item.amount])),
        [previous]
    );
    const previousTotal = (previous?.items ?? []).reduce((sum, item) => sum + item.amount, 0);
    const remaining = CATEGORY_KEYS.filter(category => !rows.some(row => row.category === category));
    const total = toTotal(rows.map(row => row.amount));

    useEffect(() => {
        if (focusCategory) {
            inputRefs.current[focusCategory]?.focus();
            inputRefs.current[focusCategory]?.select();
            setFocusCategory(null);
        }
    }, [focusCategory]);

    const clearErrors = (category: string) => {
        setFormError(null);
        setSaveError(null);
        setRowErrors(current => {
            if (!current[category]) return current;
            const next = { ...current };
            delete next[category];
            return next;
        });
    };

    const forgetFreshlyAdded = (category: string) => {
        setFreshlyAdded(current => {
            if (!current.has(category)) return current;
            const next = new Set(current);
            next.delete(category);
            return next;
        });
    };

    const updateAmount = (category: string, amount: string) => {
        setRows(current => current.map(row => row.category === category ? { ...row, amount } : row));
        forgetFreshlyAdded(category);
        clearErrors(category);
    };

    const addCategory = (category: string) => {
        setRows(current => [...current, { category, amount: String(NEW_CATEGORY_AMOUNT), isDefault: false }]);
        setFreshlyAdded(current => new Set(current).add(category));
        setPickerOpen(false);
        setFocusCategory(category);
        setFormError(null);
    };

    const removeCategory = (category: string) => {
        setRows(current => current.filter(row => row.category !== category));
        forgetFreshlyAdded(category);
        clearErrors(category);
        delete inputRefs.current[category];
    };

    const closePicker = () => {
        setPickerOpen(false);
        addButtonRef.current?.focus();
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        const validation = validateAmounts(rows, captions);
        setRowErrors(validation.rowErrors);
        setFormError(validation.formError);
        if (validation.formError) {
            return;
        }
        if (validation.firstInvalidCategory) {
            inputRefs.current[validation.firstInvalidCategory]?.focus();
            return;
        }

        setSaving(true);
        setSaveError(null);
        try {
            await onSave(validation.items);
        } catch (err) {
            setSaveError(saveErrorMessage(err, captions));
        } finally {
            setSaving(false);
        }
    };

    const hintFor = (row: BudgetDraftRow): RowHint | null => {
        if (freshlyAdded.has(row.category)) {
            return { text: formatCaption(captions.budget.hintAdded, { amount: formatCurrency(NEW_CATEGORY_AMOUNT) }), accent: true };
        }
        const previousAmount = previousAmounts.get(row.category);
        if (previousAmount !== undefined) {
            return { text: formatCaption(previousIsLastCycle ? captions.budget.hintLastCycle : captions.budget.hintPreviously, { amount: formatCurrency(previousAmount) }), accent: false };
        }
        if (row.isDefault) {
            return { text: captions.budget.hintNoBudgetLastCycle, accent: false };
        }
        return null;
    };

    const defaultNames = DEFAULT_CATEGORIES.map(categoryName);
    const defaultNamesText = defaultNames.length > 1
        ? formatCaption(captions.budget.namesJoined, { items: defaultNames.slice(0, -1).join(", "), last: defaultNames[defaultNames.length - 1] })
        : defaultNames.join("");

    return (
        <Drawer open={open} direction="bottom" onOpenChange={(next) => { if (!next && !saving) onClose(); }}>
            <DrawerContent
                onEscapeKeyDown={(event) => {
                    if (pickerOpen) {
                        event.preventDefault();
                        closePicker();
                    }
                }}
                className="inset-x-0 inset-y-auto bottom-0 h-auto max-h-[92vh] rounded-b-none rounded-t-2xl border-0 bg-white sm:mx-auto sm:max-w-lg"
            >
                <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
                    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3">
                        <div className="mx-auto h-1 w-10 rounded-full bg-gray-300" aria-hidden="true" />

                        <div className="mt-3 flex items-center justify-between gap-3">
                            <DrawerTitle className="font-serif text-2xl font-semibold leading-tight text-brand">
                                {isEditing ? captions.budget.sheetTitleEdit : captions.budget.sheetTitleNew}
                            </DrawerTitle>
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={saving}
                                aria-label={captions.common.close}
                                className="-mr-2.5 grid h-11 w-11 shrink-0 place-items-center rounded-full text-gray-500 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>
                        <DrawerDescription className="mt-0.5 text-sm text-gray-500">
                            {formatCaption(captions.budget.sheetCycle, { range: formatDateRange(rangeStart, rangeEnd) })}
                        </DrawerDescription>

                        <p className="mt-4 rounded-lg bg-gray-100 p-3 text-[13px] leading-relaxed text-gray-700">
                            {formatCaption(captions.budget.sheetNote, { names: defaultNamesText, amount: formatCurrency(NEW_CATEGORY_AMOUNT) })}
                        </p>

                        <ul className="mt-2 divide-y divide-gray-100">
                            {rows.map(row => (
                                <BudgetAmountRow
                                    key={row.category}
                                    row={row}
                                    hint={hintFor(row)}
                                    error={rowErrors[row.category]}
                                    disabled={saving}
                                    inputRef={element => { inputRefs.current[row.category] = element; }}
                                    onAmountChange={amount => updateAmount(row.category, amount)}
                                    onRemove={() => removeCategory(row.category)}
                                />
                            ))}
                        </ul>

                        {remaining.length > 0 && (
                            <CategoryPicker
                                categories={remaining}
                                open={pickerOpen}
                                disabled={saving}
                                buttonRef={addButtonRef}
                                onToggle={() => setPickerOpen(current => !current)}
                                onDismiss={() => setPickerOpen(false)}
                                onPick={addCategory}
                            />
                        )}
                    </div>

                    <div className="shrink-0 border-t border-gray-200 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
                        {formError && <p role="alert" className="mb-2 text-sm text-red-600">{formError}</p>}
                        {saveError && (
                            <p role="alert" className="mb-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{saveError}</p>
                        )}
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="text-sm text-gray-600">
                                {captions.budget.totalLabel}
                                {previousTotal > 0 && (
                                    <span className="text-gray-500"> {formatCaption(previousIsLastCycle ? captions.budget.totalLastCycle : captions.budget.totalPreviously, { amount: formatCurrency(previousTotal) })}</span>
                                )}
                            </span>
                            <span className="text-lg font-bold tabular-nums text-gray-950" aria-live="polite">{formatCurrency(total)}</span>
                        </div>
                        <div className="mt-3 grid grid-cols-3 gap-2">
                            <Button type="button" variant="outline" disabled={saving} onClick={onClose} className="col-span-1 h-12 text-base">
                                {captions.common.cancel}
                            </Button>
                            <Button type="submit" disabled={saving} className="col-span-2 h-12 text-base">
                                {saving ? captions.common.saving : captions.budget.saveBudgets}
                            </Button>
                        </div>
                    </div>
                </form>
            </DrawerContent>
        </Drawer>
    );
}

type BudgetAmountRowProps = {
    row: BudgetDraftRow,
    hint: RowHint | null,
    error?: string,
    disabled: boolean,
    inputRef: (element: HTMLInputElement | null) => void,
    onAmountChange: (amount: string) => void,
    onRemove: () => void,
}

function BudgetAmountRow({ row, hint, error, disabled, inputRef, onAmountChange, onRemove }: BudgetAmountRowProps) {
    const { captions, categoryName } = useCaptions();
    const name = categoryName(row.category);
    const inputId = `budget-amount-${row.category}`;
    const hintId = `${inputId}-hint`;
    const errorId = `${inputId}-error`;

    return (
        <li className="py-1.5">
            <div className="flex min-h-[56px] items-center gap-3">
                <CategoryDot category={row.category} className="h-3 w-3 rounded-[3px]" />
                <div className="min-w-0 flex-1">
                    <label htmlFor={inputId} className="block truncate text-sm font-medium text-gray-900">{name}</label>
                    {hint && (
                        <span id={hintId} className={cn("block truncate text-xs", hint.accent ? "font-medium text-brand" : "text-gray-500")}>
                            {hint.text}
                        </span>
                    )}
                </div>
                {!row.isDefault && (
                    <button
                        type="button"
                        onClick={onRemove}
                        disabled={disabled}
                        aria-label={formatCaption(captions.budget.removeCategoryAria, { category: name })}
                        className="grid h-11 w-9 shrink-0 place-items-center rounded-md text-gray-400 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                )}
                <div
                    className={cn(
                        "flex h-11 w-[116px] shrink-0 items-center gap-1 rounded-md border bg-white px-2.5 focus-within:border-brand focus-within:ring-1 focus-within:ring-brand",
                        error ? "border-red-600" : "border-gray-300"
                    )}
                >
                    <span className="text-sm font-semibold text-gray-500" aria-hidden="true">{CURRENCY_SYMBOL}</span>
                    <input
                        id={inputId}
                        ref={inputRef}
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder={captions.budget.amountPlaceholder}
                        value={row.amount}
                        disabled={disabled}
                        onChange={(e) => onAmountChange(e.target.value)}
                        aria-invalid={Boolean(error)}
                        aria-describedby={cn(hint && hintId, error && errorId) || undefined}
                        className="min-w-0 flex-1 border-0 bg-transparent text-right text-base font-bold tabular-nums text-gray-950 outline-none placeholder:font-normal placeholder:text-gray-400"
                    />
                </div>
            </div>
            {error && <p id={errorId} className="pb-1 text-right text-xs text-red-600">{error}</p>}
        </li>
    );
}

type CategoryPickerProps = {
    categories: readonly string[],
    open: boolean,
    disabled: boolean,
    buttonRef: RefObject<HTMLButtonElement>,
    onToggle: () => void,
    onDismiss: () => void,
    onPick: (category: string) => void,
}

function CategoryPicker({ categories, open, disabled, buttonRef, onToggle, onDismiss, onPick }: CategoryPickerProps) {
    const { captions, categoryName } = useCaptions();
    const listRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!open) {
            return;
        }
        const onPointerDown = (event: PointerEvent) => {
            const target = event.target as Node;
            if (listRef.current?.contains(target) || buttonRef.current?.contains(target)) {
                return;
            }
            onDismiss();
        };
        document.addEventListener("pointerdown", onPointerDown);
        listRef.current?.querySelector<HTMLButtonElement>("[role='option']")?.focus();
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open]);

    const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
            return;
        }
        event.preventDefault();
        const options = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("[role='option']") ?? []);
        const index = options.indexOf(document.activeElement as HTMLButtonElement);
        const nextIndex = event.key === "ArrowDown"
            ? Math.min(options.length - 1, index + 1)
            : Math.max(0, index - 1);
        options[nextIndex]?.focus();
    };

    return (
        <div className="relative mt-2 pb-4">
            {open && (
                <div
                    ref={listRef}
                    role="listbox"
                    aria-label={captions.budget.pickerAria}
                    data-vaul-no-drag
                    onKeyDown={moveFocus}
                    className="absolute inset-x-0 bottom-full z-10 mb-2 max-h-72 overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg"
                >
                    <p className="px-3 py-2 text-xs text-gray-500">
                        {formatCaption(captions.budget.pickerHint, { amount: formatCurrency(NEW_CATEGORY_AMOUNT) })}
                    </p>
                    {categories.map(category => (
                        <button
                            key={category}
                            type="button"
                            role="option"
                            aria-selected={false}
                            onClick={() => onPick(category)}
                            className="flex min-h-[44px] w-full items-center gap-3 px-3 text-left text-sm text-gray-900 hover:bg-gray-50 focus-visible:bg-gray-100 focus-visible:outline-none"
                        >
                            <CategoryDot category={category} className="h-3 w-3 rounded-[3px]" />
                            {categoryName(category)}
                        </button>
                    ))}
                </div>
            )}
            <button
                ref={buttonRef}
                type="button"
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={onToggle}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 text-sm font-semibold text-brand hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {captions.budget.addCategory}
            </button>
        </div>
    );
}
