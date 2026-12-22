"use client";

import { carPath } from "@/lib/car-path";
import { useSiteContent } from "@/components/site-content-provider";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, RotateCcw, Sparkles } from "lucide-react";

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

// A bottom sheet on a phone, a floating side panel from tablet up. The veil
// behind the content keeps the page's headline from reading through the glass.
const PANEL = cn(
	"mx-auto flex h-[85dvh] max-w-lg flex-col gap-0 [&>div.flex-1]:gap-0 [&>div.flex-1]:overflow-hidden",
	"after:pointer-events-none after:absolute after:inset-0 after:-z-[1] after:rounded-[inherit] after:bg-background/90 after:backdrop-blur-2xl",
	"sm:bottom-3 sm:left-auto sm:right-3 sm:top-3 sm:mx-0 sm:h-auto sm:max-h-none sm:w-[26rem] sm:rounded-[28px] sm:before:hidden",
	"sm:data-[state=open]:[--tw-enter-translate-x:100%] sm:data-[state=open]:[--tw-enter-translate-y:0]",
	"sm:data-[state=closed]:[--tw-exit-translate-x:100%] sm:data-[state=closed]:[--tw-exit-translate-y:0]",
	"[&>button]:right-4 [&>button]:top-5 [&>button]:grid [&>button]:size-9 [&>button]:place-items-center [&>button]:rounded-full [&>button]:bg-foreground/5"
);
const ENTER = "animate-in fade-in slide-in-from-bottom-2 duration-300";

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
			<SheetContent side="bottom" className={PANEL}>
				<SheetHeader className="flex-row items-center gap-3 border-b border-foreground/10 py-4 pr-28">
					<span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-white shadow-md">
						<Sparkles className="size-5" />
					</span>
					<div className="min-w-0">
						<SheetTitle className="display text-lg leading-tight">Car advisor</SheetTitle>
						<SheetDescription className="truncate text-xs">
							Picks from the cars in stock
						</SheetDescription>
					</div>
					{turns.length > 0 && (
						<button
							type="button"
							onClick={() => setTurns([])}
							disabled={busy}
							aria-label="Start over"
							className="pressable absolute right-14 top-5 grid size-9 place-items-center rounded-full bg-foreground/5 hover:bg-foreground/10 disabled:opacity-40"
						>
							<RotateCcw className="size-4" />
						</button>
					)}
				</SheetHeader>

				<div aria-live="polite" className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
					{turns.length === 0 && (
						<div className="flex h-full flex-col justify-end gap-4">
							<div>
								<p className="display text-2xl leading-tight">What are you looking for?</p>
								<p className="mt-1.5 text-sm text-muted-foreground">
									Tell me your budget and how you will use the car.
								</p>
							</div>
							<div className="flex flex-col items-start gap-2">
								{advisorStarters.map((starter) => (
									<GlassButton key={starter} size="sm" onClick={() => ask(starter)}>
										{starter}
									</GlassButton>
								))}
							</div>
						</div>
					)}

					{turns.map((turn, i) =>
						turn.role === "user" ? (
							<div key={i} className={cn("flex justify-end", ENTER)}>
								<p className="w-fit max-w-[85%] break-words rounded-3xl rounded-br-lg bg-foreground px-4 py-2.5 text-sm text-background">
									{turn.text}
								</p>
							</div>
						) : (
							<div key={i} className={cn("space-y-2.5", ENTER)}>
								<GlassCard tint={0.92} className="w-fit max-w-[92%] rounded-3xl rounded-bl-lg px-4 py-3">
									<p className={cn("break-words text-sm leading-relaxed", turn.failed && "text-destructive")}>
										{turn.text}
									</p>
								</GlassCard>
								{turn.cars?.map((car) => (
									<Link
										key={car.id}
										href={carPath(car)}
										onClick={() => setOpen(false)}
										className="group block"
									>
										<GlassCard tint={0.92} className="pressable flex items-center gap-3 rounded-3xl p-2 pr-3">
											<span className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl bg-muted">
												{car.image && (
													<Image src={car.image} alt="" fill sizes="112px" className="object-cover" />
												)}
											</span>
											<span className="min-w-0 flex-1">
												<span className="line-clamp-2 text-sm font-semibold leading-snug">{car.name}</span>
												<span className="display mt-1 block text-base tabular-nums">
													{formatCurrency(car.price)}
												</span>
											</span>
											<span className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground/5 transition-colors group-hover:bg-foreground group-hover:text-background">
												<ArrowUpRight className="size-4" />
											</span>
										</GlassCard>
									</Link>
								))}
							</div>
						)
					)}

					{busy && (
						<p role="status" className="flex w-fit items-center gap-1.5 rounded-3xl rounded-bl-lg bg-white px-4 py-3.5 shadow-sm">
							<span className="sr-only">Checking the floor</span>
							{[0, 150, 300].map((delay) => (
								<span
									key={delay}
									style={{ animationDelay: `${delay}ms` }}
									className="size-1.5 animate-bounce rounded-full bg-foreground/40"
								/>
							))}
						</p>
					)}
					<div ref={end} />
				</div>

				<form
					onSubmit={(e) => {
						e.preventDefault();
						ask(draft);
					}}
					className="flex items-center gap-2 border-t border-foreground/10 p-3"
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
						className={cn("size-11 p-0", draft.trim() && !busy ? "bg-primary text-white" : "bg-muted text-muted-foreground")}
					>
						<ArrowUp className="size-5" />
					</GlassButton>
				</form>
			</SheetContent>
		</Sheet>
	);
}
