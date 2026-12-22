"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { ArrowRight, Calendar, Car, Clock, Loader2, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

const formatTime = (timeString: string) => {
	try {
		return format(new Date(`2022-01-01T${timeString}`), "h:mm a");
	} catch {
		return timeString;
	}
};

const getStatusBadge = (status: string) => {
	switch (status) {
		case "PENDING":
			return <Badge className="bg-amber-500/15 text-amber-700">Pending</Badge>;
		case "CONFIRMED":
			return <Badge className="bg-green-500/15 text-emerald-700">Confirmed</Badge>;
		case "COMPLETED":
			return <Badge className="bg-ice/10 text-ice">Completed</Badge>;
		case "CANCELLED":
			return <Badge className="bg-muted text-foreground">Cancelled</Badge>;
		case "NO_SHOW":
			return <Badge className="bg-red-500/15 text-red-700">No Show</Badge>;
		default:
			return <Badge variant="outline">{status}</Badge>;
	}
};

interface TestDriveCardProps {
	booking: any;
	onCancel?: (id: string) => Promise<void>;
	isCancelling?: boolean;
	showActions?: boolean;
	isPast?: boolean;
	isAdmin?: boolean;
	renderStatusSelector?: () => React.ReactNode;
}

const TestDriveCard = ({
	booking,
	onCancel,
	isCancelling = false,
	showActions = true,
	isPast = false,
	isAdmin = false,
	renderStatusSelector,
}: TestDriveCardProps) => {
	const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

	const handleCancel = async () => {
		if (!onCancel) return;
		await onCancel(booking.id);
		setCancelDialogOpen(false);
	};

	return (
		<>
			<Card
				className={`overflow-hidden ${
					isPast ? "opacity-80 hover:opacity-100 transition-opacity" : ""
				}`}
			>
				<div className="flex flex-col sm:flex-row">
					<div className="sm:w-1/4 relative h-40 sm:h-auto bg-muted">
						{booking.car?.images && booking.car.images.length > 0 ? (
							<Image
								src={booking.car.images[0]}
								alt={`${booking.car.make} ${booking.car.model}`}
								fill
								className="object-cover"
							/>
						) : (
							<div className="w-full h-full bg-muted flex items-center justify-center">
								<Car className="h-12 w-12 text-muted-foreground" />
							</div>
						)}
						<div className="absolute top-2 right-2 sm:hidden">
							{getStatusBadge(booking.status)}
						</div>
					</div>

					<div className="p-4 sm:w-1/2 sm:flex-1">
						<div className="hidden sm:block mb-2">
							{getStatusBadge(booking.status)}
						</div>

						<h3 className="text-lg font-bold mb-1">
							{booking.car.year} {booking.car.make} {booking.car.model}
						</h3>

						{renderStatusSelector && (
							<div className="my-2">{renderStatusSelector()}</div>
						)}

						<div className="space-y-2 my-2">
							<div className="flex items-center text-muted-foreground text-sm">
								<Calendar className="h-4 w-4 mr-2" />
								{format(new Date(booking.bookingDate), "EEEE, MMMM d, yyyy")}
							</div>
							<div className="flex items-center text-muted-foreground text-sm">
								<Clock className="h-4 w-4 mr-2" />
								{formatTime(booking.startTime)} - {formatTime(booking.endTime)}
							</div>
							{isAdmin && booking.user && (
								<div className="flex items-center text-muted-foreground text-sm">
									<User className="h-4 w-4 mr-2" />
									{booking.user.name || booking.user.email}
								</div>
							)}
						</div>

						{booking.notes && (
							<div className="bg-muted p-2 rounded text-sm text-muted-foreground mt-2">
								<p className="font-medium">Notes:</p>
								<p>{booking.notes}</p>
							</div>
						)}
					</div>

					{showActions && (
						<div className="p-4 border-t sm:border-t-0 sm:border-l sm:w-1/4 sm:flex sm:flex-col sm:justify-center sm:items-center sm:space-y-2">
							<Button
								variant="outline"
								size="sm"
								className="w-full mb-2 sm:mb-0"
								asChild
							>
								<Link
									href={`/cars/${booking.carId}`}
									className="flex items-center justify-center"
								>
									View Car
									<ArrowRight className="ml-2 h-4 w-4" />
								</Link>
							</Button>

							{(booking.status === "PENDING" ||
								booking.status === "CONFIRMED") &&
								onCancel && (
									<Button
										variant="destructive"
										size="sm"
										className="w-full"
										onClick={() => setCancelDialogOpen(true)}
										disabled={isCancelling}
									>
										{isCancelling ? (
											<Loader2 className="h-4 w-4 animate-spin" />
										) : (
											"Cancel"
										)}
									</Button>
								)}
						</div>
					)}
				</div>
			</Card>

			{onCancel && (
				<Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>Cancel Test Drive</DialogTitle>
							<DialogDescription>
								Are you sure you want to cancel your test drive for{" "}
								{booking.car.year} {booking.car.make} {booking.car.model}? This
								action cannot be undone.
							</DialogDescription>
						</DialogHeader>

						<div className="py-4 space-y-2 text-sm">
							<div className="flex justify-between">
								<span className="font-medium">Date:</span>
								<span>
									{format(new Date(booking.bookingDate), "EEEE, MMMM d, yyyy")}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="font-medium">Time:</span>
								<span>
									{formatTime(booking.startTime)} - {formatTime(booking.endTime)}
								</span>
							</div>
						</div>

						<DialogFooter>
							<Button
								variant="outline"
								onClick={() => setCancelDialogOpen(false)}
								disabled={isCancelling}
							>
								Keep Reservation
							</Button>
							<Button
								variant="destructive"
								onClick={handleCancel}
								disabled={isCancelling}
							>
								{isCancelling ? (
									<>
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
										Cancelling...
									</>
								) : (
									"Cancel Reservation"
								)}
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			)}
		</>
	);
};

export default TestDriveCard;
