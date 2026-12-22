"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, X } from "lucide-react";

import { submitTradeIn } from "@/actions/trade-in";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CONDITIONS, MAX_PHOTOS, MAX_PHOTO_CHARS, type TradeInInput } from "@/lib/trade-in";

const EMPTY: TradeInInput = {
	make: "",
	model: "",
	year: "",
	mileage: "",
	condition: "Good",
	phone: "",
	notes: "",
	photos: [],
};

// Phone photos are several megabytes, so they are redrawn smaller before upload.
async function shrink(file: File) {
	const bitmap = await createImageBitmap(file);
	for (const side of [1024, 800, 640, 480]) {
		const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
		const canvas = document.createElement("canvas");
		canvas.width = Math.round(bitmap.width * scale);
		canvas.height = Math.round(bitmap.height * scale);
		const context = canvas.getContext("2d")!;
		context.fillStyle = "#fff";
		context.fillRect(0, 0, canvas.width, canvas.height);
		context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
		const url = canvas.toDataURL("image/jpeg", 0.72);
		if (url.length <= MAX_PHOTO_CHARS) return url;
	}
	throw new Error("Photo too large");
}

export default function TradeInForm() {
	const router = useRouter();
	const [form, setForm] = useState(EMPTY);
	const [busy, setBusy] = useState(false);

	const set = (key: keyof TradeInInput, value: string) => setForm((f) => ({ ...f, [key]: value }));

	const addPhotos = async (files: FileList | null) => {
		const room = MAX_PHOTOS - form.photos.length;
		try {
			const added = await Promise.all(Array.from(files ?? []).slice(0, room).map(shrink));
			setForm((f) => ({ ...f, photos: [...f.photos, ...added].slice(0, MAX_PHOTOS) }));
		} catch {
			toast.error("That photo could not be read. Try a JPG or PNG.");
		}
	};

	const submit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!form.photos.length) {
			toast.error("Add at least one photo of your car.");
			return;
		}
		setBusy(true);
		try {
			const result = await submitTradeIn(form);
			if (result.success) {
				setForm(EMPTY);
				toast.success("Sent. Your estimate is below.");
				router.refresh();
			} else {
				toast.error(result.error);
			}
		} catch {
			toast.error("No connection. Try again.");
		}
		setBusy(false);
	};

	const field = (
		key: "make" | "model" | "year" | "mileage" | "phone",
		label: string,
		props: React.ComponentProps<typeof Input> = {}
	) => (
		<label className="block min-w-0 space-y-1.5">
			<span className="text-sm font-medium">{label}</span>
			<Input
				required={key !== "phone"}
				value={form[key]}
				onChange={(e) => set(key, e.target.value)}
				{...props}
			/>
		</label>
	);

	return (
		<form onSubmit={submit}>
<GlassCard tint={0.8} className="space-y-4 rounded-[32px] p-4 sm:p-6">
			<div className="grid gap-4 sm:grid-cols-2">
				{field("make", "Make", { maxLength: 40, placeholder: "Maruti Suzuki" })}
				{field("model", "Model", { maxLength: 60, placeholder: "Swift" })}
				{field("year", "Year", { inputMode: "numeric", maxLength: 4 })}
				{field("mileage", "Kilometres driven", { inputMode: "numeric", maxLength: 7 })}
				<div className="min-w-0 space-y-1.5">
					<span className="text-sm font-medium">Condition</span>
					<Select value={form.condition} onValueChange={(v) => set("condition", v)}>
						<SelectTrigger aria-label="Condition" className="w-full">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{CONDITIONS.map((c) => (
								<SelectItem key={c} value={c}>
									{c}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
				{field("phone", "Phone (optional)", { type: "tel", maxLength: 30 })}
			</div>

			<label className="block space-y-1.5">
				<span className="text-sm font-medium">Anything we should know? (optional)</span>
				<Textarea value={form.notes} maxLength={500} onChange={(e) => set("notes", e.target.value)} />
			</label>

			<div className="space-y-2">
				<p className="text-sm font-medium">
					Photos ({form.photos.length}/{MAX_PHOTOS})
				</p>
				<div className="flex flex-wrap gap-2">
					{form.photos.map((photo, i) => (
						<div key={i} className="relative h-20 w-24 overflow-hidden rounded-2xl">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img src={photo} alt={`Photo ${i + 1}`} className="size-full object-cover" />
							<GlassButton
								type="button"
								aria-label={`Remove photo ${i + 1}`}
								onClick={() =>
									setForm((f) => ({ ...f, photos: f.photos.filter((_, n) => n !== i) }))
								}
								className="absolute right-1 top-1 size-7 p-0"
							>
								<X className="size-3.5" />
							</GlassButton>
						</div>
					))}
					{form.photos.length < MAX_PHOTOS && (
						<label className="field pressable flex h-20 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold focus-within:ring-2 focus-within:ring-ring">
							<Camera className="size-5" />
							Add photo
							<input
								type="file"
								accept="image/*"
								multiple
								className="sr-only"
								onChange={(e) => {
									addPhotos(e.target.files);
									e.target.value = "";
								}}
							/>
						</label>
					)}
				</div>
			</div>

			<GlassButton
				type="submit"
				size="lg"
				material="tinted"
				disabled={busy}
				className="w-full bg-primary text-white"
			>
				{busy ? "Estimating…" : "Get my estimate"}
			</GlassButton>
			<p className="text-xs text-muted-foreground">
				Your details and photos go to our team. Google’s AI reads them to make the estimate.
			</p>
		</GlassCard>
</form>
	);
}
