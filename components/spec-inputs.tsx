"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { DRIVETRAINS, SPEC_FIELDS, type SpecKey } from "@/lib/specs";

export default function SpecInputs({
	values,
	onChange,
}: {
	values: Partial<Record<SpecKey, string>>;
	onChange: (key: SpecKey, value: string) => void;
}) {
	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
			{SPEC_FIELDS.map((field) => (
				<div key={field.key} className="min-w-0 space-y-2">
					<Label htmlFor={`spec-${field.key}`}>
						{field.label}
						{field.unit ? ` (${field.unit})` : ""}
					</Label>
					{field.kind === "drivetrain" ? (
						<Select
							value={values[field.key] ?? ""}
							onValueChange={(value) => onChange(field.key, value)}
						>
							<SelectTrigger>
								<SelectValue placeholder={field.placeholder} />
							</SelectTrigger>
							<SelectContent>
								{DRIVETRAINS.map((option) => (
									<SelectItem key={option} value={option}>
										{option}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					) : (
						<Input
							id={`spec-${field.key}`}
							type={field.kind === "text" ? "text" : "number"}
							inputMode={field.kind === "text" ? "text" : "decimal"}
							step={field.kind === "decimal" ? "0.1" : undefined}
							min={field.kind === "text" ? undefined : 0}
							value={values[field.key] ?? ""}
							placeholder={field.placeholder}
							onChange={(e) => onChange(field.key, e.target.value)}
						/>
					)}
				</div>
			))}
		</div>
	);
}
