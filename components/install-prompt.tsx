"use client";

import LogoMark from "@/components/logo-mark";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { GlassButton, GlassCard } from "@/components/liquid-glass";

// Chromium's install event, which TypeScript does not describe.
type InstallEvent = Event & { prompt: () => Promise<void> };

const DISMISSED = "vehiql:install-dismissed";
const FLIGHT_MS = 700;

// Registers the service worker and offers to install the app: first as a banner,
// then, once dismissed, as a small icon in the header. Safari on iOS has no
// install event, so it gets the manual steps instead.
export default function InstallPrompt() {
	const [event, setEvent] = useState<InstallEvent | null>(null);
	const [ios, setIos] = useState(false);
	const [view, setView] = useState<"none" | "banner" | "flying" | "icon">("none");
	const banner = useRef<HTMLDivElement>(null);
	const icon = useRef<HTMLSpanElement>(null);
	const flyer = useRef<HTMLDivElement>(null);
	const from = useRef<DOMRect | null>(null);

	useEffect(() => {
		navigator.serviceWorker?.register("/sw.js", { updateViaCache: "none" }).catch(() => {});

		const installed =
			window.matchMedia("(display-mode: standalone)").matches ||
			(navigator as Navigator & { standalone?: boolean }).standalone;
		if (installed) return;

		let dismissed = false;
		try {
			dismissed = localStorage.getItem(DISMISSED) === "1";
		} catch {}
		const offer = () => setView(dismissed ? "icon" : "banner");

		const onPrompt = (e: Event) => {
			e.preventDefault();
			setEvent(e as InstallEvent);
			offer();
		};
		const onInstalled = () => setView("none");
		window.addEventListener("beforeinstallprompt", onPrompt);
		window.addEventListener("appinstalled", onInstalled);

		if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
			setIos(true);
			offer();
		}

		return () => {
			window.removeEventListener("beforeinstallprompt", onPrompt);
			window.removeEventListener("appinstalled", onInstalled);
		};
	}, []);

	// Carries a red "V" from the banner's place to its seat in the header.
	useEffect(() => {
		const start = from.current;
		const end = icon.current?.getBoundingClientRect();
		if (view !== "flying" || !start || !end || !flyer.current) return;

		const flight = flyer.current.animate(
			[
				{ left: `${start.left}px`, top: `${start.top}px`, width: `${start.width}px`, height: `${start.height}px`, borderRadius: "24px", backgroundColor: "rgba(255,255,255,0.85)", color: "rgba(255,255,255,0)" },
				{ offset: 0.35, left: `${start.left + start.width / 2 - 32}px`, top: `${start.top + 40}px`, width: "64px", height: "64px", borderRadius: "32px", backgroundColor: "#c81e0a", color: "#fff", transform: "rotate(-20deg)" },
				{ left: `${end.left}px`, top: `${end.top}px`, width: `${end.width}px`, height: `${end.height}px`, borderRadius: "32px", backgroundColor: "#c81e0a", color: "#fff", transform: "rotate(360deg)" },
			],
			{ duration: FLIGHT_MS, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" }
		);
		flight.onfinish = () => setView("icon");
		return () => {
			flight.onfinish = null;
			flight.cancel();
		};
	}, [view]);

	// The icon pops as it takes its seat.
	useEffect(() => {
		if (view === "icon" && from.current) {
			icon.current?.animate([{ scale: "1" }, { scale: "1.3" }, { scale: "1" }], { duration: 320, easing: "ease-out" });
		}
	}, [view]);

	const dismiss = () => {
		try {
			localStorage.setItem(DISMISSED, "1");
		} catch {}
		from.current = banner.current?.getBoundingClientRect() ?? null;
		const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		setView(still ? "icon" : "flying");
	};

	const install = async () => {
		await event?.prompt();
		setView("none");
	};

	if (view === "none") return null;

	return (
		<>
			{view !== "banner" && (
				<span ref={icon} className={`group relative flex shrink-0 ${view === "flying" ? "invisible" : ""}`}>
					<GlassButton
						type="button"
						material="tinted"
						still
						aria-label="Install Vehiql"
						className="size-9 bg-primary p-0 text-white md:size-11"
						onClick={event ? install : () => setView("banner")}
					>
						<LogoMark className="size-6 md:size-7" accent="#fff" />
					</GlassButton>
					<span
						aria-hidden
						className="pointer-events-none absolute top-full right-0 mt-3 -translate-y-1 rounded-full bg-foreground px-3 py-1.5 text-xs font-bold whitespace-nowrap text-background opacity-0 transition-all duration-200 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
					>
						Install Vehiql
					</span>
				</span>
			)}

			{/* Portalled out: the header's glass would otherwise trap fixed children. */}
			{view === "banner" &&
				createPortal(
					// Sits under the header so it never covers the tab bar or the booking bar.
					<aside
						aria-label="Install the Vehiql app"
						className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+4.5rem)] z-30 mx-auto max-w-md md:top-24"
					>
						<div ref={banner}>
							<GlassCard live tint={0.7} blur={8} className="flex items-center gap-2 rounded-[24px] p-2.5 sm:gap-3 sm:p-3">
								<span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-white max-[359px]:hidden">
									<LogoMark className="size-7" accent="#fff" />
								</span>
								<div className="min-w-0 flex-1">
									<p className="text-sm font-bold">Install Vehiql</p>
									<p className="text-xs leading-snug text-muted-foreground">
										{ios && !event
											? "Tap Share, then Add to Home Screen."
											: "Add it to your home screen."}
									</p>
								</div>
								{event && (
									<GlassButton size="sm" material="tinted" className="shrink-0 bg-primary text-white" onClick={install}>
										Install
									</GlassButton>
								)}
								<GlassButton aria-label="Dismiss" className="size-9 shrink-0 p-0" onClick={dismiss}>
									<X className="size-4" />
								</GlassButton>
							</GlassCard>
						</div>
					</aside>,
					document.body
				)}

			{view === "flying" &&
				createPortal(
					<div
						ref={flyer}
						aria-hidden
						className="pointer-events-none fixed z-50 grid place-items-center overflow-hidden shadow-xl"
					>
						<LogoMark className="size-7" accent="#fff" />
					</div>,
					document.body
				)}
		</>
	);
}
