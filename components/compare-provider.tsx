"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { SpecValues } from "@/lib/specs";
import { toast } from "@/components/liquid-glass/glass-toast";

export type CompareCarItem = SpecValues & {
	id: string;
	make: string;
	model: string;
	year: number;
	price: number;
	mileage: number;
	color: string;
	fuel_type: string;
	transmission: string;
	body_type: string;
	seating_capacity?: number | null;
	images?: string[];
};

interface CompareContextValue {
	items: CompareCarItem[];
	addOrToggleCar: (car: CompareCarItem) => void;
	removeCar: (id: string) => void;
	clearAll: () => void;
	isInCompare: (id: string) => boolean;
}

const CompareContext = createContext<CompareContextValue | null>(null);
const STORAGE_KEY = "vehiql_compare_cars";
const MAX_COMPARE = 3;

export function CompareProvider({ children }: { children: React.ReactNode }) {
	const [items, setItems] = useState<CompareCarItem[]>([]);

	useEffect(() => {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) {
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) {
					setItems(parsed.slice(0, MAX_COMPARE));
				}
			}
		} catch {
			// Ignore storage errors
		}
	}, []);

	const persist = (next: CompareCarItem[]) => {
		setItems(next);
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
		} catch {
			// Ignore storage errors
		}
	};

	const isInCompare = (id: string) => items.some((item) => item.id === id);

	const addOrToggleCar = (car: CompareCarItem) => {
		if (isInCompare(car.id)) {
			persist(items.filter((item) => item.id !== car.id));
			toast(`Removed ${car.make} ${car.model} from compare`);
			return;
		}
		if (items.length >= MAX_COMPARE) {
			toast.error(`You can compare up to ${MAX_COMPARE} vehicles at once`);
			return;
		}
		persist([...items, car]);
		toast.success(`Added ${car.make} ${car.model} to compare`);
	};

	const removeCar = (id: string) => {
		persist(items.filter((item) => item.id !== id));
	};

	const clearAll = () => {
		persist([]);
	};

	return (
		<CompareContext.Provider
			value={{ items, addOrToggleCar, removeCar, clearAll, isInCompare }}
		>
			{children}
		</CompareContext.Provider>
	);
}

export function useCompare() {
	const ctx = useContext(CompareContext);
	if (!ctx) {
		throw new Error("useCompare must be used inside CompareProvider");
	}
	return ctx;
}
