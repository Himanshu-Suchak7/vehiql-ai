"use client";

import React, { useState, useTransition } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";

import { saveSiteContent, type ShowroomDetails } from "@/actions/content";
import { toast } from "@/components/liquid-glass/glass-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { budgetBands, type SiteContent } from "@/lib/site-content";

function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>{title}</CardTitle>
				<CardDescription>{hint}</CardDescription>
			</CardHeader>
			<CardContent className="grid min-w-0 gap-4 sm:grid-cols-2">{children}</CardContent>
		</Card>
	);
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
	return (
		<Label className={`flex min-w-0 flex-col items-stretch gap-2 ${wide ? "sm:col-span-2" : ""}`}>
			{label}
			{children}
		</Label>
	);
}

export default function ContentForm({
	initialContent,
	initialShowroom,
}: {
	initialContent: SiteContent;
	initialShowroom: ShowroomDetails;
}) {
	const [content, setContent] = useState(initialContent);
	const [showroom, setShowroom] = useState(initialShowroom);
	// Edited as one suggestion per line.
	const [starters, setStarters] = useState(initialContent.advisorStarters.join("\n"));
	const [saving, startSaving] = useTransition();

	const set = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
		setContent((current) => ({ ...current, [key]: value }));
	const setItem = <K extends "budgets" | "steps" | "faqs">(key: K, index: number, patch: Partial<SiteContent[K][number]>) =>
		setContent((current) => ({
			...current,
			[key]: current[key].map((item, i) => (i === index ? { ...item, ...patch } : item)),
		}));

	const text = (key: "heroLine1" | "heroLine2" | "heroHighlight" | "footerTitle" | "footerText" | "footerCredit") => ({
		value: content[key],
		onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(key, e.target.value),
	});
	const detail = (key: keyof ShowroomDetails) => ({
		value: showroom[key],
		onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
			setShowroom((current) => ({ ...current, [key]: e.target.value })),
	});
	const amount = (key: "budgetLow" | "budgetHigh" | "loanRate") => ({
		type: "number",
		min: 0,
		step: "any",
		value: Number.isNaN(content[key]) ? "" : content[key],
		onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(key, e.target.valueAsNumber),
	});

	const save = (e: React.FormEvent) => {
		e.preventDefault();
		startSaving(async () => {
			const result = await saveSiteContent(
				{ ...content, advisorStarters: starters.split("\n") },
				showroom
			);
			if (result.success) toast.success("Site content saved");
			else toast.error(result.error);
		});
	};

	const bands = budgetBands(content);

	return (
		<form onSubmit={save} className="space-y-4">
			<Section title="Showroom" hint="Shown to every visitor in the footer, home and car pages.">
				<Field label="Name"><Input {...detail("name")} required /></Field>
				<Field label="Phone"><Input {...detail("phone")} type="tel" placeholder="+91 98765 43210" required /></Field>
				<Field label="Email"><Input {...detail("email")} type="email" required /></Field>
				<Field label="Address"><Input {...detail("address")} placeholder="Street, area, city, PIN code" required /></Field>
			</Section>

			<Section title="Home headline" hint="The large text at the top of the home page.">
				<Field label="First line"><Input {...text("heroLine1")} /></Field>
				<Field label="Second line"><Input {...text("heroLine2")} /></Field>
				<Field label="Red word"><Input {...text("heroHighlight")} /></Field>
				<Field label="Paragraph" wide>
					<Textarea value={content.heroText} onChange={(e) => set("heroText", e.target.value)} />
				</Field>
			</Section>

			<Section title="Budget bands and loan" hint="Amounts are in lakh rupees. 100 lakh shows as 1 crore.">
				<Field label="First band ends at (lakh)"><Input {...amount("budgetLow")} /></Field>
				<Field label="Top band starts at (lakh)"><Input {...amount("budgetHigh")} /></Field>
				{content.budgets.map((budget, i) => (
					<div key={i} className="grid min-w-0 gap-2 sm:col-span-2 sm:grid-cols-[1fr_2fr]">
						<Field label={bands[i].range}>
							<Input value={budget.name} onChange={(e) => setItem("budgets", i, { name: e.target.value })} />
						</Field>
						<Field label="Note">
							<Input value={budget.note} onChange={(e) => setItem("budgets", i, { note: e.target.value })} />
						</Field>
					</div>
				))}
				<Field label="Example loan rate (% a year)"><Input {...amount("loanRate")} /></Field>
			</Section>

			<Section title="How it works" hint="The three steps on the home page.">
				{content.steps.map((step, i) => (
					<div key={i} className="grid min-w-0 gap-2 sm:col-span-2 sm:grid-cols-[1fr_2fr]">
						<Field label={`Step ${i + 1}`}>
							<Input value={step.title} onChange={(e) => setItem("steps", i, { title: e.target.value })} />
						</Field>
						<Field label="Description">
							<Input value={step.text} onChange={(e) => setItem("steps", i, { text: e.target.value })} />
						</Field>
					</div>
				))}
			</Section>

			<Section title="Questions" hint="Shown on the home and car pages. Empty ones are dropped.">
				{content.faqs.map((faq, i) => (
					<div key={i} className="min-w-0 space-y-2 sm:col-span-2">
						<Field label={`Question ${i + 1}`}>
							<Input value={faq.question} onChange={(e) => setItem("faqs", i, { question: e.target.value })} />
						</Field>
						<Textarea
							aria-label={`Answer ${i + 1}`}
							value={faq.answer}
							onChange={(e) => setItem("faqs", i, { answer: e.target.value })}
						/>
						<Button type="button" variant="outline" size="sm" onClick={() => set("faqs", content.faqs.filter((_, j) => j !== i))}>
							<Trash2 className="size-4" /> Remove question {i + 1}
						</Button>
					</div>
				))}
				<div className="sm:col-span-2">
					<Button type="button" variant="outline" onClick={() => set("faqs", [...content.faqs, { question: "", answer: "" }])}>
						<Plus className="size-4" /> Add question
					</Button>
				</div>
			</Section>

			<Section title="Advisor and footer" hint="Chat suggestions and the footer banner.">
				<Field label="Advisor suggestions, up to three, one per line" wide>
					<Textarea value={starters} onChange={(e) => setStarters(e.target.value)} />
				</Field>
				<Field label="Banner title"><Input {...text("footerTitle")} /></Field>
				<Field label="Banner text"><Input {...text("footerText")} /></Field>
				<Field label="Credit line" wide><Input {...text("footerCredit")} /></Field>
			</Section>

			<div className="flex justify-end">
				<Button type="submit" disabled={saving} className="w-full sm:w-auto">
					{saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
					Save changes
				</Button>
			</div>
		</form>
	);
}
