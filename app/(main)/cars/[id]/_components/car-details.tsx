"use client";

import { testDrivePath } from "@/lib/car-path";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { format } from "date-fns";
import { toast } from "@/components/liquid-glass/glass-toast";
import {
	Calendar,
	Car,
	GitCompareArrows,
	Expand,
	Heart,
	Share2,
	X,
} from "lucide-react";

import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import {
	GlassDialog,
	GlassDialogContent,
	GlassDialogTitle,
	GlassDialogTrigger,
} from "@/components/liquid-glass/glass-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { useCompare } from "@/components/compare-provider";
import useFetch from "@/hooks/use-fetch";
import { toggleSavedCar } from "@/actions/car-listing";
import { submitCarInquiry } from "@/actions/inquiries";
import { formatCurrency } from "@/lib/helper";
import { formatKm } from "@/lib/india";
import GalleryViewer from "@/components/gallery-viewer";
import DealershipSection from "@/components/dealership-section";
import FaqSection from "@/components/faq-section";
import SectionHead from "@/components/section-head";
import { formatSpec, pickSpecs, SPEC_FIELDS } from "@/lib/specs";
import EmiCalculator from "./emi-calculator";

interface CarDetailsProps {
	car: any;
	testDriveInfo: {
		userTestDrive: {
			id: string;
			status: string;
			bookingDate: string;
			startTime: string;
			endTime: string;
		} | null;
		dealership: {
			name: string;
			address: string;
			phone_number: string;
			email: string;
			working_hours: Array<{
				id: string;
				day_of_week: string;
				open_time: string;
				close_time: string;
				is_open: boolean;
			}>;
		} | null;
	};
}

const CarDetails = ({ car, testDriveInfo }: CarDetailsProps) => {
	const router = useRouter();
	const { isSignedIn } = useAuth();
	const [currentImageIndex, setCurrentImageIndex] = useState(0);
	const [galleryOpen, setGalleryOpen] = useState(false);
	const [emiOpen, setEmiOpen] = useState(false);
	const [isWishlisted, setIsWishlisted] = useState(
		Boolean(car.wishlisted ?? car.whislisted)
	);
	const [inquiryOpen, setInquiryOpen] = useState(false);
	const [inquiryName, setInquiryName] = useState("");
	const [inquiryEmail, setInquiryEmail] = useState("");
	const [inquiryPhone, setInquiryPhone] = useState("");
	const [offerAmount, setOfferAmount] = useState("");
	const [inquiryMessage, setInquiryMessage] = useState("");
	const [submittingInquiry, setSubmittingInquiry] = useState(false);
	const { addOrToggleCar, isInCompare } = useCompare();
	const inCompare = isInCompare(car.id);

	const {
		loading: savingCar,
		fn: toggleSavedCarFn,
		data: toggleResult,
		error: toggleError,
	} = useFetch(toggleSavedCar);

	useEffect(() => {
		if (toggleResult?.success && toggleResult.saved !== isWishlisted) {
			setIsWishlisted(toggleResult.saved);
			toast.success(toggleResult.message);
		}
	}, [toggleResult, isWishlisted]);

	useEffect(() => {
		if (toggleError) {
			toast.error("Failed to update saved cars");
		}
	}, [toggleError]);

	const handleSaveCar = async () => {
		if (!isSignedIn) {
			toast.error("Please sign in to save cars");
			router.push("/sign-in");
			return;
		}
		if (savingCar) return;
		await toggleSavedCarFn(car.id);
	};

	const handleShare = () => {
		if (typeof navigator !== "undefined" && navigator.share) {
			navigator
				.share({
					title: `${car.year} ${car.make} ${car.model}`,
					text: `Check out this ${car.year} ${car.make} ${car.model} on Vehiql AI!`,
					url: window.location.href,
				})
				.catch(() => copyToClipboard());
		} else {
			copyToClipboard();
		}
	};

	const copyToClipboard = () => {
		if (typeof navigator !== "undefined" && navigator.clipboard) {
			navigator.clipboard.writeText(window.location.href);
			toast.success("Link copied to clipboard");
		}
	};

	const handleBookTestDrive = () => {
		if (!isSignedIn) {
			toast.error("Please sign in to book a test drive");
			router.push("/sign-in");
			return;
		}
		router.push(testDrivePath(car));
	};

	const handleSubmitInquiry = async (e: React.FormEvent) => {
		e.preventDefault();
		setSubmittingInquiry(true);
		try {
			const res = await submitCarInquiry({
				carId: car.id,
				name: inquiryName,
				email: inquiryEmail,
				phone: inquiryPhone || undefined,
				offerAmount: offerAmount ? Number(offerAmount) : undefined,
				message: inquiryMessage,
			});
			if (res.success) {
				toast.success("Inquiry sent to dealership");
				setInquiryOpen(false);
				setInquiryMessage("");
				setOfferAmount("");
			} else {
				toast.error(res.error || "Failed to send inquiry");
			}
		} finally {
			setSubmittingInquiry(false);
		}
	};

	const facts: [string, string][] = [
		["Year", String(car.year)],
		["KM driven", formatKm(car.mileage)],
		["Fuel", car.fuel_type],
		["Gearbox", car.transmission],
		["Body", car.body_type],
		...(car.seating_capacity ? [["Seats", String(car.seating_capacity)] as [string, string]] : []),
		["Colour", car.color],
		...SPEC_FIELDS.flatMap((field) => {
			const value = formatSpec(car, field.key);
			return value ? [[field.label, value] as [string, string]] : [];
		}),
	];

	return (
		<div className="space-y-12 md:space-y-24">
			<div className="grid items-start gap-4 lg:grid-cols-[8fr_4fr] lg:gap-7">
				<div className="min-w-0">
					<div className="aspect-[4/3] sm:aspect-video rounded-[28px] overflow-hidden relative mb-3 border border-foreground/10 bg-card">
						{car.images && car.images.length > 0 ? (
							<button
								type="button"
								onClick={() => setGalleryOpen(true)}
								aria-label="Open full-screen photos"
								className="absolute inset-0 cursor-zoom-in"
							>
								<Image
								src={car.images[currentImageIndex]}
								alt={`${car.year} ${car.make} ${car.model}`}
								fill
								className="object-cover"
								loading="eager"
								fetchPriority="high"
							/>
								<GlassCard tint={0.8} className="absolute bottom-3 right-3 flex items-center gap-1.5 tabular-nums rounded-full px-3 py-1.5 text-xs font-semibold">
									<Expand className="h-3.5 w-3.5" />
									{currentImageIndex + 1} / {car.images.length}
								</GlassCard>
							</button>
						) : (
							<div className="w-full h-full bg-muted flex items-center justify-center">
								<Car className="h-24 w-24 text-muted-foreground" />
							</div>
						)}
					</div>

					{car.images && car.images.length > 1 && (
						<div className="flex gap-2 overflow-x-auto pb-2">
							{car.images.map((image: string, index: number) => (
								<div
									key={index}
									onClick={() => setCurrentImageIndex(index)}
									className={`relative cursor-pointer rounded-2xl h-16 w-20 shrink-0 transition overflow-hidden ${
										index === currentImageIndex
											? "border-2 border-primary"
											: "opacity-70 hover:opacity-100"
									}`}
								>
									<Image
										src={image}
										alt={`${car.year} ${car.make} ${car.model} - view ${index + 1}`}
										fill
										className="object-cover"
									/>
								</div>
							))}
						</div>
					)}
				</div>

				<aside>
<GlassCard tint={0.8} className="min-w-0 space-y-4 rounded-[26px] p-5 md:rounded-[36px] md:p-7">
					<p className="eyebrow">{car.status === "AVAILABLE" ? "Available" : car.status.toLowerCase()}</p>
					<h1 className="display break-words text-3xl xl:text-[42px]">
						{car.make}
						<br />
						{car.model}
					</h1>
					<div className="flex flex-wrap items-baseline gap-x-3 border-b border-foreground/10 pb-3">
						<p className="display text-3xl tabular-nums xl:text-[38px]">{formatCurrency(car.price)}</p>
						{/* The library's glass pop-up as it ships, not the app's veiled adapter. */}
						<GlassDialog
							open={emiOpen}
							onOpenChange={(open) => setEmiOpen(open)}
							closeOnOutsidePress={false}
						>
							<GlassDialogTrigger size="sm" className="text-redline">
								Work out EMI
							</GlassDialogTrigger>
							<GlassDialogContent
								tint={0.78}
								blur={22}
								className="max-h-[92dvh] w-[min(46rem,calc(100%-1.5rem))]! max-w-none!"
							>
								<div className="flex items-center justify-between gap-3">
									<GlassDialogTitle className="display text-xl">EMI calculator</GlassDialogTitle>
									<GlassButton
										aria-label="Close"
										onClick={() => setEmiOpen(false)}
										className="size-10 shrink-0 p-0"
									>
										<X className="size-4" />
									</GlassButton>
								</div>
								<EmiCalculator price={car.price} />
							</GlassDialogContent>
						</GlassDialog>
					</div>
					<p className="whitespace-pre-line leading-relaxed text-muted-foreground">{car.description}</p>

					{(car.status === "SOLD" || car.status === "UNAVAILABLE") && (
						<Alert variant="destructive" className="mb-4">
							<AlertTitle className="capitalize">
								This car is {car.status.toLowerCase()}
							</AlertTitle>
							<AlertDescription>Please check back later.</AlertDescription>
						</Alert>
					)}

					{car.status !== "SOLD" && car.status !== "UNAVAILABLE" && (
						<GlassButton
							material="tinted"
							className="w-full py-6 text-base bg-primary text-white"
							onClick={handleBookTestDrive}
							disabled={Boolean(testDriveInfo.userTestDrive)}
						>
							<span className="flex items-center justify-center gap-2">
								<Calendar className="h-5 w-5" />
								{testDriveInfo.userTestDrive
									? `Booked for ${format(
											new Date(testDriveInfo.userTestDrive.bookingDate),
											"EEEE, MMMM d, yyyy"
									  )}`
									: "Book Test Drive"}
							</span>
						</GlassButton>
					)}

					<Dialog open={inquiryOpen} onOpenChange={setInquiryOpen}>
								<DialogTrigger asChild>
									<GlassButton className="w-full">
										Ask about this car
									</GlassButton>
								</DialogTrigger>
								<DialogContent className="sm:max-w-md">
									<DialogHeader>
										<DialogTitle>
											Inquire about {car.year} {car.make} {car.model}
										</DialogTitle>
									</DialogHeader>
									<form onSubmit={handleSubmitInquiry} className="space-y-4">
										<div className="space-y-1.5">
											<Label htmlFor="inq-name">Your Name</Label>
											<Input
												id="inq-name"
												required
												value={inquiryName}
												onChange={(e) => setInquiryName(e.target.value)}
												placeholder="Jane Doe"
											/>
										</div>
										<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
											<div className="space-y-1.5">
												<Label htmlFor="inq-email">Email</Label>
												<Input
													id="inq-email"
													type="email"
													required
													value={inquiryEmail}
													onChange={(e) => setInquiryEmail(e.target.value)}
													placeholder="you@example.com"
												/>
											</div>
											<div className="space-y-1.5">
												<Label htmlFor="inq-phone">Phone (optional)</Label>
												<Input
													id="inq-phone"
													value={inquiryPhone}
													onChange={(e) => setInquiryPhone(e.target.value)}
													placeholder="+91 98765 43210"
												/>
											</div>
										</div>
										<div className="space-y-1.5">
											<Label htmlFor="inq-offer">
												Offer amount in ₹ (optional)
											</Label>
											<Input
												id="inq-offer"
												type="number"
												min={0}
												value={offerAmount}
												onChange={(e) => setOfferAmount(e.target.value)}
												placeholder={String(car.price)}
											/>
										</div>
										<div className="space-y-1.5">
											<Label htmlFor="inq-msg">Message</Label>
											<Textarea
												id="inq-msg"
												required
												value={inquiryMessage}
												onChange={(e) => setInquiryMessage(e.target.value)}
												placeholder="Is this vehicle available for inspection this weekend?"
											/>
										</div>
										<GlassButton
											type="submit"
											disabled={submittingInquiry}
											material="tinted"
											className="w-full bg-foreground text-white"
										>
											{submittingInquiry ? "Sending..." : "Submit Inquiry"}
										</GlassButton>
									</form>
								</DialogContent>
							</Dialog>

					<div className="grid grid-cols-2 [&>*:last-child]:col-span-2 gap-2 [&>*]:min-w-0 [&>*]:px-2 [&>*]:text-[13px]">
						<GlassButton
								material={isWishlisted ? "tinted" : "clear"}
								className={`w-full ${isWishlisted ? "bg-primary text-white" : ""}`}
								onClick={handleSaveCar}
								aria-pressed={isWishlisted}
							>
								<span className="flex items-center justify-center gap-1.5">
									<Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
									{isWishlisted ? "Saved" : "Save"}
								</span>
							</GlassButton>
						<GlassButton
							material={inCompare ? "tinted" : "clear"}
							className={`w-full ${
								inCompare ? "bg-primary text-white" : ""
							}`}
							onClick={() =>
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
								})
							}
						>
							<span className="flex items-center justify-center gap-1.5">
								<GitCompareArrows className="h-4 w-4" />
								{inCompare ? "Comparing" : "Compare"}
							</span>
						</GlassButton>
						<GlassButton className="w-full" onClick={handleShare}>
							<span className="flex items-center justify-center gap-1.5">
								<Share2 className="h-4 w-4" />
								Share
							</span>
						</GlassButton>
					</div>
				</GlassCard>
</aside>
			</div>

			<section className="space-y-5 md:space-y-8">
				<SectionHead eyebrow="The numbers" title="At a glance" />
				<dl className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
					{facts.map(([label, value], i) => (
						<div
							key={label}
							className={`min-w-0 ${i === facts.length - 1 && facts.length % 2 ? "col-span-2 md:col-span-1" : ""}`}
						>
<GlassCard tint={0.8} className="h-full p-4 md:p-7">
							<dt className="text-[13px] font-bold text-muted-foreground">{label}</dt>
							<dd className="display mt-2 break-words text-base md:text-xl">{value}</dd>
</GlassCard>
						</div>
					))}
				</dl>
			</section>

			<FaqSection />

			<DealershipSection dealership={testDriveInfo.dealership} />
			{galleryOpen && (
				<GalleryViewer
					images={car.images}
					alt={`${car.year} ${car.make} ${car.model}`}
					index={currentImageIndex}
					onIndexChange={setCurrentImageIndex}
					onClose={() => setGalleryOpen(false)}
				/>
			)}
			{/* Mobile Sticky Bottom Action Bar */}
			{car.status !== "SOLD" && car.status !== "UNAVAILABLE" && (
				<div className="md:hidden fixed bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+0.75rem)] inset-x-2 mx-auto z-30 max-w-md">
					<GlassCard
						live
						className="rounded-2xl border border-foreground/10 shadow-xl px-3 py-2 flex items-center justify-between gap-2"
					>
						<div className="min-w-0">
							<p className="text-[10px] text-muted-foreground">Price</p>
							<p className="text-sm sm:text-base font-bold text-ice tabular-nums truncate">
								{formatCurrency(car.price)}
							</p>
						</div>
						<div className="flex items-center gap-1.5 shrink-0">
							<GlassButton size="sm" onClick={() => setInquiryOpen(true)}>
								Offer
							</GlassButton>
							<GlassButton
								size="sm"
								material="tinted"
								className="bg-primary text-white"
								onClick={handleBookTestDrive}
								disabled={Boolean(testDriveInfo.userTestDrive)}
							>
								{testDriveInfo.userTestDrive ? "Booked" : "Book Drive"}
							</GlassButton>
						</div>
					</GlassCard>
				</div>
			)}
		</div>
	);
};

export default CarDetails;
