"use client";

import { GlassCard } from "@/components/liquid-glass";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { toast } from "@/components/liquid-glass/glass-toast";

import { cancelTestDrive } from "@/actions/test-drive";
import TestDriveCard from "@/components/test-drive-card";
import { Button } from "@/components/ui/button";
import useFetch from "@/hooks/use-fetch";

interface ReservationsListProps {
	initialData: {
		success: boolean;
		error?: string;
		data?: any[];
	};
}

const ReservationsList = ({ initialData }: ReservationsListProps) => {
	const { loading: cancelling, fn: cancelBookingFn } =
		useFetch(cancelTestDrive);

	const handleCancelBooking = async (bookingId: string) => {
		await cancelBookingFn(bookingId);
		toast.success("Test drive cancelled");
	};

	const upcomingBookings =
		initialData?.data?.filter((booking) =>
			["PENDING", "CONFIRMED"].includes(booking.status)
		) || [];

	const pastBookings =
		initialData?.data?.filter((booking) =>
			["COMPLETED", "CANCELLED", "NO_SHOW"].includes(booking.status)
		) || [];

	if (!initialData?.data || initialData.data.length === 0) {
		return (
			<GlassCard tint={0.8} className="flex min-h-80 flex-col items-center justify-center rounded-[32px] p-8 text-center">
				<div className="bg-muted p-4 rounded-full mb-4">
					<Calendar className="h-8 w-8 text-muted-foreground" />
				</div>
				<h3 className="text-lg font-medium mb-2">No Reservations Found</h3>
				<p className="text-muted-foreground mb-6 max-w-md">
					You don&apos;t have any test drive reservations yet. Browse our cars
					and book a test drive to get started.
				</p>
				<Button variant="default" asChild>
					<Link href="/cars">Browse Cars</Link>
				</Button>
			</GlassCard>
		);
	}

	return (
		<Tabs defaultValue="upcoming" className="gap-5">
			<TabsList>
				<TabsTrigger value="upcoming">Upcoming ({upcomingBookings.length})</TabsTrigger>
				<TabsTrigger value="past">Past ({pastBookings.length})</TabsTrigger>
			</TabsList>
			<TabsContent value="upcoming" className="space-y-4">
				{upcomingBookings.length === 0 && (
					<p className="text-muted-foreground">No upcoming test drives.</p>
				)}
				{upcomingBookings.map((booking) => (
					<TestDriveCard
						key={booking.id}
						booking={booking}
						onCancel={handleCancelBooking}
						isCancelling={cancelling}
						showActions
					/>
				))}
			</TabsContent>
			<TabsContent value="past">
				{pastBookings.length === 0 && (
					<p className="text-muted-foreground">No past test drives.</p>
				)}
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
					{pastBookings.map((booking) => (
						<TestDriveCard key={booking.id} booking={booking} showActions={false} isPast />
					))}
				</div>
			</TabsContent>
		</Tabs>
	);
};

export default ReservationsList;
