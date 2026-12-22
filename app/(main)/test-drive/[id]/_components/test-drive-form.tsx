"use client";

import { carPath } from "@/lib/car-path";
import { formatKm } from "@/lib/india";
import { GlassButton } from "@/components/liquid-glass";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format, parseISO } from "date-fns";
import { CalendarIcon, Car, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "@/components/liquid-glass/glass-toast";

import { bookTestDrive } from "@/actions/test-drive";
import { Button } from "@/components/ui/button";
import { GlassSlideToConfirm } from "@/components/liquid-glass";
import { Card, CardContent } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import useFetch from "@/hooks/use-fetch";
import { formatCurrency } from "@/lib/helper";

const testDriveSchema = z.object({
	date: z.date({
		error: "Please select a date for your test drive",
	}),
	timeSlot: z.string({
		error: "Please select a time slot",
	}),
	notes: z.string().optional(),
});

type TestDriveFormValues = z.infer<typeof testDriveSchema>;

interface TestDriveFormProps {
	car: any;
	testDriveInfo: {
		dealership: any;
		existingBookings?: Array<{
			date: string;
			startTime: string;
			endTime: string;
		}>;
	};
}

const TestDriveForm = ({ car, testDriveInfo }: TestDriveFormProps) => {
	const router = useRouter();
	const [availableTimeSlots, setAvailableTimeSlots] = useState<
		Array<{ id: string; label: string; startTime: string; endTime: string }>
	>([]);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [bookingDetails, setBookingDetails] = useState<{
		date: string;
		timeSlot: string;
		notes?: string;
	} | null>(null);

	const {
		control,
		handleSubmit,
		watch,
		setValue,
		reset,
		formState: { errors },
	} = useForm<TestDriveFormValues>({
		resolver: zodResolver(testDriveSchema),
		defaultValues: {
			date: undefined,
			timeSlot: "",
			notes: "",
		},
	});

	const dealership = testDriveInfo?.dealership;
	const existingBookings = testDriveInfo?.existingBookings || [];
	const selectedDate = watch("date");

	const {
		loading: bookingInProgress,
		fn: bookTestDriveFn,
		data: bookingResult,
		error: bookingError,
	} = useFetch(bookTestDrive);

	useEffect(() => {
		if (bookingResult?.success && bookingResult.data) {
			setBookingDetails({
				date: format(
					parseISO(bookingResult.data.booking_date),
					"EEEE, MMMM d, yyyy"
				),
				timeSlot: `${format(
					parseISO(`2022-01-01T${bookingResult.data.start_time}`),
					"h:mm a"
				)} - ${format(
					parseISO(`2022-01-01T${bookingResult.data.end_time}`),
					"h:mm a"
				)}`,
				notes: bookingResult.data.notes,
			});
			setShowConfirmation(true);
			reset();
		} else if (bookingResult && !bookingResult.success) {
			toast.error(bookingResult.error || "Failed to book test drive");
		}
	}, [bookingResult, reset]);

	useEffect(() => {
		if (bookingError) {
			toast.error(bookingError.message || "Failed to book test drive");
		}
	}, [bookingError]);

	useEffect(() => {
		if (!selectedDate) return;

		const dayOfWeek = format(selectedDate, "EEEE").toUpperCase();
		const daySchedule = dealership?.working_hours?.find(
			(d: any) => d.day_of_week === dayOfWeek
		);

		if (daySchedule && !daySchedule.is_open) {
			setAvailableTimeSlots([]);
			return;
		}

		const openHour = daySchedule
			? parseInt(daySchedule.open_time.split(":")[0], 10)
			: 9;
		const closeHour = daySchedule
			? parseInt(daySchedule.close_time.split(":")[0], 10)
			: 18;

		const slots: Array<{
			id: string;
			label: string;
			startTime: string;
			endTime: string;
		}> = [];

		for (let hour = openHour; hour < closeHour; hour++) {
			const startTime = `${hour.toString().padStart(2, "0")}:00`;
			const endTime = `${(hour + 1).toString().padStart(2, "0")}:00`;

			const isBooked = existingBookings.some((booking) => {
				return (
					booking.date === format(selectedDate, "yyyy-MM-dd") &&
					(booking.startTime === startTime || booking.endTime === endTime)
				);
			});

			if (!isBooked) {
				slots.push({
					id: `${startTime}-${endTime}`,
					label: `${startTime} - ${endTime}`,
					startTime,
					endTime,
				});
			}
		}

		setAvailableTimeSlots(slots);
		setValue("timeSlot", "");
	}, [selectedDate, dealership, existingBookings, setValue]);

	const isDayDisabled = (day: Date) => {
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		if (day < today) return true;

		const nextMonth = new Date();
		nextMonth.setMonth(nextMonth.getMonth() + 1);
		if (day > nextMonth) return true;

		if (dealership?.working_hours?.length) {
			const dayOfWeek = format(day, "EEEE").toUpperCase();
			const daySchedule = dealership.working_hours.find(
				(d: any) => d.day_of_week === dayOfWeek
			);
			return daySchedule ? !daySchedule.is_open : false;
		}

		return false;
	};

	const onSubmit = async (data: TestDriveFormValues) => {
		const selectedSlot = availableTimeSlots.find(
			(slot) => slot.id === data.timeSlot
		);

		if (!selectedSlot) {
			toast.error("Selected time slot is not available");
			return;
		}

		await bookTestDriveFn({
			carId: car.id,
			bookingDate: format(data.date, "yyyy-MM-dd"),
			startTime: selectedSlot.startTime,
			endTime: selectedSlot.endTime,
			notes: data.notes,
		});
	};

	const handleCloseConfirmation = () => {
		setShowConfirmation(false);
		router.push(carPath(car));
	};

	const openDays = Array.from({ length: 31 }, (_, i) => {
		const day = new Date();
		day.setHours(0, 0, 0, 0);
		day.setDate(day.getDate() + i);
		return day;
	})
		.filter((day) => !isDayDisabled(day))
		.slice(0, 10);

	return (
		<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[4fr_8fr] [&>*]:min-w-0">
			{/* Car Summary */}
			<div>
				<Card>
					<CardContent className="p-6">
						<h2 className="text-xl font-bold mb-4">Car Details</h2>

						<div className="aspect-video rounded-lg overflow-hidden relative mb-4 bg-muted">
							{car.images && car.images.length > 0 ? (
								<Image
									src={car.images[0]}
									alt={`${car.year} ${car.make} ${car.model}`}
									fill
									className="object-cover"
								/>
							) : (
								<div className="w-full h-full bg-muted flex items-center justify-center">
									<Car className="h-12 w-12 text-muted-foreground" />
								</div>
							)}
						</div>

						<h3 className="text-lg font-bold">
							{car.year} {car.make} {car.model}
						</h3>

						<div className="mt-2 text-xl font-bold text-ice">
							{formatCurrency(car.price)}
						</div>

						<div className="mt-4 text-sm text-muted-foreground space-y-1">
							<div className="flex justify-between py-1 border-b">
								<span>KM driven</span>
								<span className="font-medium">
									{formatKm(car.mileage)}
								</span>
							</div>
							<div className="flex justify-between py-1 border-b">
								<span>Fuel Type</span>
								<span className="font-medium">{car.fuel_type}</span>
							</div>
							<div className="flex justify-between py-1 border-b">
								<span>Transmission</span>
								<span className="font-medium">{car.transmission}</span>
							</div>
							<div className="flex justify-between py-1 border-b">
								<span>Body Type</span>
								<span className="font-medium">{car.body_type}</span>
							</div>
							<div className="flex justify-between py-1">
								<span>Color</span>
								<span className="font-medium">{car.color}</span>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="mt-6">
					<CardContent className="p-6">
						<h2 className="text-xl font-bold mb-4">Dealership Info</h2>
						<div className="text-sm space-y-2">
							<p className="font-medium">
								{dealership?.name || "Vehiql Motors"}
							</p>
							<p className="text-muted-foreground">
								{dealership?.address || "Address Not Available"}
							</p>
							<p className="text-muted-foreground">
								Phone: {dealership?.phone_number || "Not Available"}
							</p>
							<p className="text-muted-foreground">
								Email: {dealership?.email || "Not Available"}
							</p>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Booking Form */}
			<div>
				<Card>
					<CardContent className="p-6">
						<h2 className="text-xl font-bold mb-6">Schedule Your Test Drive</h2>

						<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
							<div className="space-y-2">
								<label className="block text-sm font-medium">
									Pick a day
								</label>
								<Controller
									name="date"
									control={control}
									render={({ field }) => (
										<div>
											<div className="flex flex-wrap gap-2">
												{openDays.map((day) => {
													const picked = field.value?.toDateString() === day.toDateString();
													return (
														<GlassButton
															key={day.toISOString()}
															type="button"
															size="sm"
															aria-pressed={picked}
															material={picked ? "tinted" : "clear"}
															className={picked ? "bg-foreground text-white" : ""}
															onClick={() => field.onChange(day)}
														>
															{format(day, "EEE d MMM")}
														</GlassButton>
													);
												})}
											</div>
											{errors.date && (
												<p className="text-sm font-medium text-destructive mt-1">
													{errors.date.message}
												</p>
											)}
										</div>
									)}
								/>
							</div>

							<div className="space-y-2">
								<label className="block text-sm font-medium">
									Pick a time
								</label>
								<Controller
									name="timeSlot"
									control={control}
									render={({ field }) => (
										<div>
											{availableTimeSlots.length === 0 ? (
												<p className="text-sm text-muted-foreground">
													{selectedDate ? "No free slots on this day." : "Pick a day first."}
												</p>
											) : (
												<div className="flex flex-wrap gap-2">
													{availableTimeSlots.map((slot) => {
														const picked = field.value === slot.id;
														return (
															<GlassButton
																key={slot.id}
																type="button"
																size="sm"
																aria-pressed={picked}
																material={picked ? "tinted" : "clear"}
																className={picked ? "bg-foreground text-white" : ""}
																onClick={() => field.onChange(slot.id)}
															>
																{slot.startTime}
															</GlassButton>
														);
													})}
												</div>
											)}
											{errors.timeSlot && (
												<p className="text-sm font-medium text-destructive mt-1">
													{errors.timeSlot.message}
												</p>
											)}
										</div>
									)}
								/>
							</div>

							<div className="space-y-2">
								<label className="block text-sm font-medium">
									Additional Notes (Optional)
								</label>
								<Controller
									name="notes"
									control={control}
									render={({ field }) => (
										<Textarea
											{...field}
											placeholder="Any specific questions or requests for your test drive?"
											className="min-h-24"
										/>
									)}
								/>
							</div>

							<div className="pt-2">
								<GlassSlideToConfirm
									pendingLabel="Booking..."
									successLabel="Reserved"
									onConfirm={() => handleSubmit(onSubmit)()}
									fillClassName="bg-foreground text-white"
								>
									{bookingInProgress
										? "Booking Test Drive..."
										: "Slide to Confirm Test Drive"}
								</GlassSlideToConfirm>
							</div>
						</form>

						<div className="mt-8 bg-muted p-4 rounded-lg">
							<h3 className="font-medium mb-2">What to expect</h3>
							<ul className="space-y-2 text-sm text-muted-foreground">
								<li className="flex items-start">
									<CheckCircle2 className="h-4 w-4 text-green-500 mr-2 mt-0.5 shrink-0" />
									Bring your driver&apos;s license for verification
								</li>
								<li className="flex items-start">
									<CheckCircle2 className="h-4 w-4 text-green-500 mr-2 mt-0.5 shrink-0" />
									Test drives typically last 30-60 minutes
								</li>
								<li className="flex items-start">
									<CheckCircle2 className="h-4 w-4 text-green-500 mr-2 mt-0.5 shrink-0" />
									A dealership representative will accompany you
								</li>
							</ul>
						</div>
					</CardContent>
				</Card>
			</div>

			<Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2">
							<CheckCircle2 className="h-5 w-5 text-green-500" />
							Test Drive Booked Successfully
						</DialogTitle>
						<DialogDescription>
							Your test drive has been confirmed with the following details:
						</DialogDescription>
					</DialogHeader>

					{bookingDetails && (
						<div className="py-4 space-y-3 text-sm">
							<div className="flex justify-between">
								<span className="font-medium">Car:</span>
								<span>
									{car.year} {car.make} {car.model}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="font-medium">Date:</span>
								<span>{bookingDetails.date}</span>
							</div>
							<div className="flex justify-between">
								<span className="font-medium">Time Slot:</span>
								<span>{bookingDetails.timeSlot}</span>
							</div>
							<div className="flex justify-between">
								<span className="font-medium">Dealership:</span>
								<span>{dealership?.name || "Vehiql Motors"}</span>
							</div>
						</div>
					)}

					<div className="flex justify-end gap-2">
						<Button variant="outline" onClick={() => router.push("/reservations")}>
							My Reservations
						</Button>
						<Button onClick={handleCloseConfirmation}>Done</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default TestDriveForm;
