"use client";

import { useState } from "react";

import { updateCarSpecs } from "@/actions/cars";
import { toast } from "@/components/liquid-glass/glass-toast";
import SpecInputs from "@/components/spec-inputs";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { SPEC_FIELDS, type SpecKey, type SpecValues } from "@/lib/specs";

type Car = SpecValues & { id: string; make: string; model: string };

// Mounted per car (keyed by id), so the fields start from that car's values.
export default function EditSpecsDialog({
	car,
	onClose,
	onSaved,
}: {
	car: Car;
	onClose: () => void;
	onSaved: () => void;
}) {
	const [values, setValues] = useState(
		() =>
			Object.fromEntries(
				SPEC_FIELDS.map((field) => [field.key, String(car[field.key] ?? "")])
			) as Record<SpecKey, string>
	);
	const [saving, setSaving] = useState(false);

	const save = async (e: React.FormEvent) => {
		e.preventDefault();
		setSaving(true);
		try {
			await updateCarSpecs(car.id, values);
			toast.success("Specs saved");
			onSaved();
			onClose();
		} catch {
			toast.error("Could not save the specs. Try again.");
			setSaving(false);
		}
	};

	return (
		<Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>
						Specs: {car.make} {car.model}
					</DialogTitle>
				</DialogHeader>
				<form onSubmit={save} className="space-y-4">
					<SpecInputs
						values={values}
						onChange={(key, value) => setValues((old) => ({ ...old, [key]: value }))}
					/>
					<DialogFooter>
						<Button type="button" variant="outline" onClick={onClose}>
							Cancel
						</Button>
						<Button type="submit" disabled={saving}>
							{saving ? "Saving…" : "Save specs"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
