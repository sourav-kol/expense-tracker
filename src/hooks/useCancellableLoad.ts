import { DependencyList, useEffect, useState } from "react";

export const useCancellableLoad = <T,>(load: (() => Promise<T>) | null, deps: DependencyList) => {
    const [data, setData] = useState<T | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(Boolean(load));

    useEffect(() => {
        if (!load) {
            return;
        }
        let cancelled = false;
        setIsLoading(true);
        load()
            .then(result => {
                if (!cancelled) setData(result);
            })
            .catch(console.error)
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, deps);

    return { data, isLoading };
};
