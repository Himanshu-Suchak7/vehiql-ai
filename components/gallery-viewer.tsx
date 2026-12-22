"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { GlassButton, GlassCard } from "@/components/liquid-glass";

const MAX_SCALE = 4;
const TAP_SCALE = 2.5;
const REST = { scale: 1, x: 0, y: 0 };

type Point = { x: number; y: number };

// Full-screen photo viewer: swipe between photos, pinch or double-tap to zoom,
// drag down to close. A native modal dialog gives it focus trapping and Escape.
export default function GalleryViewer({
	images,
	alt,
	index,
	onIndexChange,
	onClose,
}: {
	images: string[];
	alt: string;
	index: number;
	onIndexChange: (index: number) => void;
	onClose: () => void;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	const stage = useRef<HTMLDivElement>(null);
	const pointers = useRef(new Map<number, Point>());
	const gesture = useRef({
		start: { x: 0, y: 0 } as Point,
		from: REST,
		distance: 0,
		time: 0,
		axis: null as "x" | "y" | null,
		pinched: false,
	});
	const lastTap = useRef({ time: 0, x: 0, y: 0 });

	const [zoom, setZoom] = useState(REST);
	const [drag, setDrag] = useState({ x: 0, y: 0 });
	const [moving, setMoving] = useState(false);

	useEffect(() => {
		const node = dialog.current;
		if (node && !node.open) node.showModal();
		return () => node?.close();
	}, []);

	const go = (next: number) => {
		if (next < 0 || next >= images.length) return;
		setZoom(REST);
		onIndexChange(next);
	};

	// Where a screen point sits relative to the middle of the stage.
	const fromCentre = (point: Point) => {
		const box = stage.current!.getBoundingClientRect();
		return { x: point.x - box.left - box.width / 2, y: point.y - box.top - box.height / 2 };
	};

	// A zoomed photo cannot be dragged off the stage.
	const clamp = ({ scale, x, y }: typeof REST) => {
		const box = stage.current!.getBoundingClientRect();
		const limitX = (box.width * (scale - 1)) / 2;
		const limitY = (box.height * (scale - 1)) / 2;
		return {
			scale,
			x: Math.min(limitX, Math.max(-limitX, x)),
			y: Math.min(limitY, Math.max(-limitY, y)),
		};
	};

	const twoFingers = () => {
		const [a, b] = [...pointers.current.values()];
		return {
			distance: Math.hypot(a.x - b.x, a.y - b.y),
			middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
		};
	};

	const onPointerDown = (e: React.PointerEvent) => {
		e.currentTarget.setPointerCapture(e.pointerId);
		const point = { x: e.clientX, y: e.clientY };
		pointers.current.set(e.pointerId, point);
		setMoving(true);

		const g = gesture.current;
		if (pointers.current.size === 1) {
			Object.assign(g, { start: point, from: zoom, time: e.timeStamp, axis: null, pinched: false });
		} else if (pointers.current.size === 2) {
			const { distance, middle } = twoFingers();
			Object.assign(g, { start: middle, from: zoom, distance, pinched: true });
			setDrag({ x: 0, y: 0 });
		}
	};

	const onPointerMove = (e: React.PointerEvent) => {
		if (!pointers.current.has(e.pointerId)) return;
		pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
		const g = gesture.current;

		if (pointers.current.size >= 2) {
			const { distance, middle } = twoFingers();
			const scale = Math.min(MAX_SCALE, Math.max(1, (g.from.scale * distance) / g.distance));
			const ratio = scale / g.from.scale;
			const start = fromCentre(g.start);
			const now = fromCentre(middle);
			// The spot between the fingers stays between the fingers.
			setZoom(
				clamp({
					scale,
					x: now.x - (start.x - g.from.x) * ratio,
					y: now.y - (start.y - g.from.y) * ratio,
				})
			);
			return;
		}

		const dx = e.clientX - g.start.x;
		const dy = e.clientY - g.start.y;

		if (zoom.scale > 1) {
			setZoom(clamp({ scale: g.from.scale, x: g.from.x + dx, y: g.from.y + dy }));
		} else if (!g.pinched) {
			if (!g.axis && Math.hypot(dx, dy) > 8) g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
			if (g.axis === "x") {
				const atEnd = (dx > 0 && index === 0) || (dx < 0 && index === images.length - 1);
				setDrag({ x: atEnd ? dx / 3 : dx, y: 0 });
			} else if (g.axis === "y") {
				setDrag({ x: 0, y: Math.max(0, dy) });
			}
		}
	};

	const onPointerEnd = (e: React.PointerEvent) => {
		if (!pointers.current.delete(e.pointerId)) return;
		const g = gesture.current;

		// One finger stays down after a pinch: it carries on as a pan.
		if (pointers.current.size === 1) {
			const [rest] = [...pointers.current.values()];
			Object.assign(g, { start: rest, from: zoom });
			return;
		}
		if (pointers.current.size > 1) return;

		setMoving(false);
		setDrag({ x: 0, y: 0 });
		if (zoom.scale < 1.05) setZoom(REST);
		if (g.pinched || e.type === "pointercancel") return;

		const dx = e.clientX - g.start.x;
		const dy = e.clientY - g.start.y;
		const elapsed = Math.max(1, e.timeStamp - g.time);

		if (Math.hypot(dx, dy) < 8) {
			const last = lastTap.current;
			const double =
				e.timeStamp - last.time < 300 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 30;
			lastTap.current = { time: double ? 0 : e.timeStamp, x: e.clientX, y: e.clientY };
			if (!double) return;
			const at = fromCentre({ x: e.clientX, y: e.clientY });
			setZoom(
				zoom.scale > 1
					? REST
					: clamp({ scale: TAP_SCALE, x: at.x * (1 - TAP_SCALE), y: at.y * (1 - TAP_SCALE) })
			);
			return;
		}

		if (zoom.scale > 1) return;
		if (g.axis === "x") {
			const far = Math.abs(dx) > stage.current!.clientWidth * 0.2;
			const flick = Math.abs(dx) > 30 && Math.abs(dx) / elapsed > 0.5;
			if (far || flick) go(index + (dx < 0 ? 1 : -1));
		} else if (g.axis === "y" && (dy > 120 || (dy > 40 && dy / elapsed > 0.6))) {
			onClose();
		}
	};

	const settle = moving ? "" : "transition-transform duration-300 ease-out motion-reduce:transition-none";

	return (
		<dialog
			ref={dialog}
			aria-label={`Photos of ${alt}`}
			onCancel={(e) => {
				e.preventDefault();
				onClose();
			}}
			onKeyDown={(e) => {
				if (e.key === "ArrowLeft") go(index - 1);
				if (e.key === "ArrowRight") go(index + 1);
			}}
			className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-foreground backdrop:bg-transparent"
		>
			<div
				aria-hidden
				className="absolute inset-0 bg-background"
				style={{ opacity: 1 - Math.min(drag.y / 400, 0.7) }}
			/>

			<div
				ref={stage}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerEnd}
				onPointerCancel={onPointerEnd}
				className="absolute inset-0 touch-none select-none overflow-hidden"
			>
				<div
					className={`absolute inset-0 ${settle}`}
					style={{ transform: `translate3d(${drag.x}px, ${drag.y}px, 0)` }}
				>
					{images.map((src, i) =>
						Math.abs(i - index) > 1 ? null : (
							<div
								key={i}
								className={`absolute inset-0 ${settle}`}
								style={{ transform: `translate3d(${(i - index) * 100}%, 0, 0)` }}
								aria-hidden={i !== index}
							>
								<div
									className={`absolute inset-0 ${settle}`}
									style={
										i === index
											? { transform: `translate3d(${zoom.x}px, ${zoom.y}px, 0) scale(${zoom.scale})` }
											: undefined
									}
								>
									<Image
										src={src}
										alt={`${alt}, photo ${i + 1}`}
										fill
										sizes="200vw"
										draggable={false}
										className="pointer-events-none object-contain"
									/>
								</div>
							</div>
						)
					)}
				</div>
			</div>

			<div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
				<GlassCard tint={0.8} className="rounded-full px-3 py-1.5 font-mono text-sm font-semibold">
<span aria-live="polite" className="tabular-nums">
					{index + 1} / {images.length}
				</span>
</GlassCard>
				<GlassButton onClick={onClose} aria-label="Close photos" className="pointer-events-auto size-11 p-0">
					<X className="size-5" />
				</GlassButton>
			</div>

			{images.length > 1 && (
				<div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-4 p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
					<GlassButton
						onClick={() => go(index - 1)}
						disabled={index === 0}
						aria-label="Previous photo"
						className="pointer-events-auto size-12 p-0"
					>
						<ChevronLeft className="size-5" />
					</GlassButton>
					<GlassButton
						onClick={() => go(index + 1)}
						disabled={index === images.length - 1}
						aria-label="Next photo"
						className="pointer-events-auto size-12 p-0"
					>
						<ChevronRight className="size-5" />
					</GlassButton>
				</div>
			)}
		</dialog>
	);
}
