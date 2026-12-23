"use client";

import { carPath } from "@/lib/car-path";
import { iconTone, type Tone } from "@/lib/photo-tone";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { CarIcon, GitCompareArrows, Heart, Loader2 } from "lucide-react";

import { toggleSavedCar } from "@/actions/car-listing";
import { useCompare } from "@/components/compare-provider";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import useFetch from "@/hooks/use-fetch";
import { formatCurrency } from "@/lib/helper";
import { pickSpecs } from "@/lib/specs";
import { cn } from "@/lib/utils";

// Liquid glass on the photo. Only the icon changes tone with what is behind it.
// The `!` outranks the text colour the glass picks for itself. White icons
// also get a smoked layer over the glass, which otherwise draws too pale.
const PHOTO_BUTTON = "size-10 p-0 [&_svg]:stroke-[2.25]";
const TONE: Record<Tone, string> = {
	light: "text-white! after:pointer-events-none after:absolute after:inset-0 after:-z-[1] after:rounded-full after:bg-black/35 [&_svg]:drop-shadow-[0_1px_2px_rgb(0_0_0/0.7)]",
	dark: "text-neutral-900! [&_svg]:drop-shadow-[0_1px_1px_rgb(255_255_255/0.7)]",
};

// `eager` is for cards on screen at first paint, so their photo is not held back.
const CarCard = ({ car, eager = false }: { car: any; eager?: boolean }) => {
	const [tones, setTones] = useState<{ compare: Tone; save: Tone }>({ compare: "dark", save: "dark" });
	const { isSignedIn } = useAuth();
	const [isSaved, setIsSaved] = useState(
		Boolean(car.wishlisted ?? car.whislisted)
	);
	const router = useRouter();
	const { addOrToggleCar, isInCompare } = useCompare();
	const inCompare = isInCompare(car.id);

	const {
		loading: isToggling,
		fn: toggleSavedCarFn,
		data: toggleResult,
		error: toggleError,
	} = useFetch(toggleSavedCar);

	useEffect(() => {
		if (toggleResult?.success && toggleResult.saved !== isSaved) {
			setIsSaved(toggleResult.saved);
			toast.success(toggleResult.message);
		}
	}, [toggleResult, isSaved]);

	useEffect(() => {
		if (toggleError) {
			toast.error("Failed to update favorites");
		}
	}, [toggleError]);

	// The two buttons sit 10px from the top right corner, 40px wide, 6px apart.
	const readTones = (img: HTMLImageElement) => {
		const frame = img.parentElement;
		if (!frame) return;
		const box = { width: frame.clientWidth, height: frame.clientHeight };
		const at = (right: number) => iconTone(img, box, { x: box.width - right - 40, y: 10, size: 40 });
		setTones({ compare: at(56), save: at(10) });
	};

	const handleToggleSave = async (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();

		if (!isSignedIn) {
			toast.error("Please sign in to save cars");
			router.push("/sign-in");
			return;
		}

		if (isToggling) return;
		await toggleSavedCarFn(car.id);
	};

	const handleToggleCompare = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		addOrToggleCar({
			id: car.id,
			make: car.make,
			model: car.model,
			year: car.year,
			price: car.price,
			mileage: car.mileage,
			color: car.color,
			fuel_type: car.fuel_type,
			transmission: car.transmission,
			body_type: car.body_type,
			seating_capacity: car.seating_capacity,
			...pickSpecs(car),
			images: car.images,
		});
	};

	// The demo data names these in camelCase, the database in snake_case.
	const specs = [
		{ label: "KM", value: car.mileage?.toLocaleString("en-IN") },
		{ label: "Gearbox", value: car.transmission?.replace("Automatic", "Auto") },
		{ label: "Fuel", value: car.fuel_type ?? car.fuelType },
	];

	return (
		<Link href={carPath(car)} className="group pressable block h-full">
			<GlassCard className="h-full overflow-hidden rounded-[28px] p-0">
				<div className="relative m-2 aspect-[4/3] overflow-hidden rounded-[22px] bg-[radial-gradient(ellipse_at_50%_80%,#ffffff,#e4e7ee_75%)]">
					{car.images?.length > 0 ? (
						<Image
							src={car.images[0]}
							alt={`${car.year} ${car.make} ${car.model}`}
							fill
							sizes="(max-width: 768px) 90vw, (max-width: 1200px) 50vw, 33vw"
							loading={eager ? "eager" : "lazy"}
							fetchPriority={eager ? "high" : undefined}
							onLoad={(e) => readTones(e.currentTarget)}
							className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
						/>
					) : (
						<div className="flex h-full w-full items-center justify-center">
							<CarIcon className="size-10 text-muted-foreground/50" />
						</div>
					)}

					<span className="absolute left-2.5 top-2.5 rounded-full border border-white bg-white/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">
						{car.body_type ?? car.bodyType}
					</span>

					<div className="absolute right-2.5 top-2.5 flex gap-1.5">
						<GlassButton
							onClick={handleToggleCompare}
							aria-label={inCompare ? "Remove from compare" : "Add to compare"}
							aria-pressed={inCompare}
							material={inCompare ? "tinted" : "clear"}
							className={cn(PHOTO_BUTTON, inCompare ? "bg-ice text-white" : TONE[tones.compare])}
						>
							<GitCompareArrows className="size-4" />
						</GlassButton>
						<GlassButton
							onClick={handleToggleSave}
							disabled={Boolean(isToggling)}
							aria-label={isSaved ? "Unsave car" : "Save car"}
							aria-pressed={isSaved}
							material={isSaved ? "tinted" : "clear"}
							className={cn(PHOTO_BUTTON, isSaved ? "bg-primary text-white" : TONE[tones.save])}
						>
							{isToggling ? (
								<Loader2 className="size-4 animate-spin" />
							) : (
								<Heart className={cn("size-4", isSaved && "fill-current")} />
							)}
						</GlassButton>
					</div>
				</div>

				<div className="px-4 pt-1">
					<p className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground tabular-nums">
						{car.year} · {car.color}
					</p>
					<h3 className="display truncate text-lg">
						{car.make} {car.model}
					</h3>
				</div>

				<div className="p-4">
					<dl className="grid grid-cols-3 gap-2 font-mono">
						{specs.map((spec) => (
							<div key={spec.label} className="min-w-0 border-l-2 border-foreground/15 pl-2">
								<dt className="text-[9px] uppercase tracking-widest text-muted-foreground">
									{spec.label}
								</dt>
								<dd className="truncate text-xs font-semibold">{spec.value ?? "N/A"}</dd>
							</div>
						))}
					</dl>
					<p className="mt-3 flex items-baseline justify-between gap-2 border-t border-foreground/10 pt-3">
						<span className="display truncate text-xl tabular-nums">
							{formatCurrency(car.price)}
						</span>
						<span className="shrink-0 text-xs font-bold uppercase tracking-widest text-redline">
							Details →
						</span>
					</p>
				</div>
			</GlassCard>
		</Link>
	);
};

export default CarCard;
