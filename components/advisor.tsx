"use client";

import { useSiteContent } from "@/components/site-content-provider";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUp, Sparkles } from "lucide-react";

import { askAdvisor, type AdvisorCar, type AdvisorMessage } from "@/actions/advisor";
import { OPEN_ADVISOR } from "@/components/advisor-button";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { Input } from "@/components/ui/input";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { formatCurrency } from "@/lib/helper";
import { cn } from "@/lib/utils";

type Turn = AdvisorMessage & { cars?: AdvisorCar[]; failed?: boolean };


export default function Advisor() {
	const { advisorStarters } = useSiteContent();
	const [open, setOpen] = useState(false);
	const [turns, setTurns] = useState<Turn[]>([]);
	const [draft, setDraft] = useState("");
	const [busy, setBusy] = useState(false);
	const end = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const show = () => setOpen(true);
		window.addEventListener(OPEN_ADVISOR, show);
		return () => window.removeEventListener(OPEN_ADVISOR, show);
	}, []);

	useEffect(() => {
		end.current?.scrollIntoView({ block: "nearest" });
	}, [turns, busy]);

	const ask = async (question: string) => {
		const text = question.trim();
		if (!text || busy) return;

		const next: Turn[] = [...turns.filter((t) => !t.failed), { role: "user", text }];
		setTurns(next);
		setDraft("");
		setBusy(true);
		try {
			const answer = await askAdvisor(next.map(({ role, text }) => ({ role, text })));
			setTurns([
				...next,
				answer.success
					? { role: "model", text: answer.reply, cars: answer.cars }
					: { role: "model", text: answer.error, failed: true },
			]);
		} catch {
			setTurns([
				...next,
				{ role: "model", text: "No connection. Try again.", failed: true },
			]);
		}
		setBusy(false);
	};

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger asChild>
				<GlassButton
					aria-label="Ask the car advisor"
					material="tinted"
					still
					className="size-10 shrink-0 border border-foreground/10 bg-white p-0 shadow-sm"
				>
					<Sparkles className="size-4 text-redline" />
				</GlassButton>
			</SheetTrigger>
			<SheetContent side="bottom" className="mx-auto flex h-[85dvh] max-w-lg flex-col gap-0">
				<SheetHeader>
					<SheetTitle>Car advisor</SheetTitle>
					<SheetDescription>
						Tell me your budget and how you will use the car.
					</SheetDescription>
				</SheetHeader>

				<div aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-2">
					{turns.length === 0 && (
						<div className="flex flex-col items-start gap-2">
							{advisorStarters.map((starter) => (
								<GlassButton key={starter} size="sm" onClick={() => ask(starter)}>
									{starter}
								</GlassButton>
							))}
						</div>
					)}

					{turns.map((turn, i) => (
						<div key={i} className={cn("space-y-2", turn.role === "user" && "flex justify-end")}>
							<p
								className={cn(
									"w-fit max-w-[85%] break-words rounded-3xl px-4 py-2.5 text-sm",
									turn.role === "user" ? "bg-foreground text-background" : "border border-white bg-white/70 shadow-sm backdrop-blur-xl",
									turn.failed && "text-destructive"
								)}
							>
								{turn.text}
							</p>
							{turn.cars?.map((car) => (
								<Link
									key={car.id}
									href={`/cars/${car.id}`}
									onClick={() => setOpen(false)}
								>
<GlassCard tint={0.8} className="pressable flex items-center gap-3 rounded-3xl p-2">
									<span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-2xl bg-white">
										{car.image && (
											<Image src={car.image} alt="" fill sizes="80px" className="object-cover" />
										)}
									</span>
									<span className="min-w-0">
										<span className="block truncate text-sm font-semibold">{car.name}</span>
										<span className="font-mono text-xs">{formatCurrency(car.price)}</span>
									</span>
								</GlassCard>
</Link>
							))}
						</div>
					))}

					{busy && <p className="animate-pulse text-sm text-muted-foreground">Checking the floor…</p>}
					<div ref={end} />
				</div>

				<form
					onSubmit={(e) => {
						e.preventDefault();
						ask(draft);
					}}
					className="flex items-center gap-2 p-3"
				>
					<div className="min-w-0 flex-1">
						<Input
							aria-label="Your question"
							value={draft}
							maxLength={500}
							placeholder="Budget, use, must-haves"
							onChange={(e) => setDraft(e.target.value)}
						/>
					</div>
					<GlassButton
						type="submit"
						material="tinted"
						disabled={busy || !draft.trim()}
						aria-label="Send"
						className="size-11 bg-primary p-0 text-white"
					>
						<ArrowUp className="size-5" />
					</GlassButton>
				</form>
			</SheetContent>
		</Sheet>
	);
}
