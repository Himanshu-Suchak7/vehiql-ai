"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Loader2, Search } from "lucide-react";
import { toast } from "@/components/liquid-glass/glass-toast";

import { getAdminTestDrives, updateTestDriveStatus } from "@/actions/admin";
import { cancelTestDrive } from "@/actions/test-drive";
import TestDriveCard from "@/components/test-drive-card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import useFetch from "@/hooks/use-fetch";
import { Booking_Status } from "@/lib/generated/prisma";

const TestDrivesList = () => {
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState("ALL");

	const {
		loading: fetchingTestDrives,
		fn: fetchTestDrives,
		data: testDrivesData,
		error: testDrivesError,
	} = useFetch(getAdminTestDrives);

	const {
		loading: updatingStatus,
		fn: updateStatusFn,
		data: updateResult,
		error: updateError,
	} = useFetch(updateTestDriveStatus);

	const {
		loading: cancelling,
		fn: cancelTestDriveFn,
		data: cancelResult,
		error: cancelError,
	} = useFetch(cancelTestDrive);

	useEffect(() => {
		fetchTestDrives({ search, status: statusFilter });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [search, statusFilter]);

	useEffect(() => {
		if (testDrivesError) {
			toast.error("Failed to load test drives");
		}
		if (updateError) {
			toast.error("Failed to update test drive status");
		}
		if (cancelError) {
			toast.error("Failed to cancel test drive");
		}
	}, [testDrivesError, updateError, cancelError]);

	useEffect(() => {
		if (updateResult?.success) {
			toast.success("Test drive status updated successfully");
			fetchTestDrives({ search, status: statusFilter });
		}
		if (cancelResult?.success) {
			toast.success("Test drive cancelled successfully");
			fetchTestDrives({ search, status: statusFilter });
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [updateResult, cancelResult]);

	const handleSearchSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		fetchTestDrives({ search, status: statusFilter });
	};

	const handleUpdateStatus = async (
		bookingId: string,
		newStatus: Booking_Status
	) => {
		if (updatingStatus) return;
		await updateStatusFn(bookingId, newStatus);
	};

	const handleCancel = async (bookingId: string) => {
		await cancelTestDriveFn(bookingId);
	};

	return (
		<div className="space-y-4">
			<div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
				<div className="flex flex-col sm:flex-row gap-4 w-full">
					<Select value={statusFilter} onValueChange={setStatusFilter}>
						<SelectTrigger className="w-full sm:w-48">
							<SelectValue placeholder="All Statuses" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="ALL">All Statuses</SelectItem>
							<SelectItem value="PENDING">Pending</SelectItem>
							<SelectItem value="CONFIRMED">Confirmed</SelectItem>
							<SelectItem value="COMPLETED">Completed</SelectItem>
							<SelectItem value="CANCELLED">Cancelled</SelectItem>
							<SelectItem value="NO_SHOW">No Show</SelectItem>
						</SelectContent>
					</Select>

					<form onSubmit={handleSearchSubmit} className="flex w-full">
						<div className="relative flex-1">
							<Input
								type="search"
								placeholder="Search by car or customer..."
								start={<Search className="h-4 w-4" />}
									className="w-full"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
							/>
						</div>
						<Button type="submit" className="ml-2">
							Search
						</Button>
					</form>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Calendar className="h-5 w-5" />
						<span>Test Drive Bookings</span>
					</CardTitle>
					<CardDescription>
						Manage all test drive reservations and update their status
					</CardDescription>
				</CardHeader>

				<CardContent>
					{fetchingTestDrives && !testDrivesData ? (
						<div className="flex justify-center items-center py-12">
							<Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
						</div>
					) : testDrivesData && !testDrivesData.success ? (
						<Alert variant="destructive">
							<AlertTitle>Error</AlertTitle>
							<AlertDescription>
								{testDrivesData.error || "Failed to load test drives"}
							</AlertDescription>
						</Alert>
					) : testDrivesData?.data?.length === 0 ? (
						<div className="flex flex-col items-center justify-center py-12 px-4 text-center">
							<Calendar className="h-12 w-12 text-muted-foreground/60 mb-4" />
							<h3 className="text-lg font-medium text-foreground mb-1">
								No test drives found
							</h3>
							<p className="text-muted-foreground mb-4">
								{statusFilter !== "ALL" || search
									? "No test drive bookings match your filter criteria"
									: "There are no test drive bookings yet."}
							</p>
						</div>
					) : (
						<div className="space-y-4">
							{testDrivesData?.data?.map((booking: any) => (
								<TestDriveCard
									key={booking.id}
									booking={booking}
									onCancel={handleCancel}
									showActions={["PENDING", "CONFIRMED"].includes(
										booking.status
									)}
									isAdmin
									isCancelling={cancelling}
									renderStatusSelector={() => (
										<Select
											value={booking.status}
											onValueChange={(value) =>
												handleUpdateStatus(
													booking.id,
													value as Booking_Status
												)
											}
											disabled={updatingStatus}
										>
											<SelectTrigger className="w-full h-8">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="PENDING">Pending</SelectItem>
												<SelectItem value="CONFIRMED">Confirmed</SelectItem>
												<SelectItem value="COMPLETED">Completed</SelectItem>
												<SelectItem value="CANCELLED">Cancelled</SelectItem>
												<SelectItem value="NO_SHOW">No Show</SelectItem>
											</SelectContent>
										</Select>
									)}
								/>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
};

export default TestDrivesList;
