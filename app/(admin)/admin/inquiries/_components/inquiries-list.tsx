"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Loader2, Mail, MessageSquare, Phone } from "lucide-react";
import { toast } from "@/components/liquid-glass/glass-toast";

import { getAdminInquiries, updateInquiryStatus } from "@/actions/inquiries";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import useFetch from "@/hooks/use-fetch";
import { Inquiry_Status } from "@/lib/generated/prisma";
import { formatCurrency } from "@/lib/helper";

const InquiriesList = () => {
	const [statusFilter, setStatusFilter] = useState("ALL");

	const {
		loading,
		fn: fetchInquiries,
		data: result,
		error,
	} = useFetch(getAdminInquiries);

	const {
		loading: updating,
		fn: updateStatusFn,
		data: updateResult,
	} = useFetch(updateInquiryStatus);

	useEffect(() => {
		fetchInquiries(statusFilter);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [statusFilter]);

	useEffect(() => {
		if (error) {
			toast.error("Failed to load inquiries");
		}
	}, [error]);

	useEffect(() => {
		if (updateResult?.success) {
			toast.success("Inquiry status updated");
			fetchInquiries(statusFilter);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [updateResult]);

	const handleStatusChange = async (id: string, status: Inquiry_Status) => {
		await updateStatusFn(id, status);
	};

	const getStatusBadge = (status: string) => {
		switch (status) {
			case "OPEN":
				return <Badge className="bg-amber-500/15 text-amber-700">Open</Badge>;
			case "REPLIED":
				return <Badge className="bg-ice/10 text-ice">Replied</Badge>;
			case "CLOSED":
				return <Badge className="bg-muted text-foreground">Closed</Badge>;
			default:
				return <Badge variant="outline">{status}</Badge>;
		}
	};

	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<Select value={statusFilter} onValueChange={setStatusFilter}>
					<SelectTrigger className="w-48">
						<SelectValue placeholder="Filter by status" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="ALL">All Inquiries</SelectItem>
						<SelectItem value="OPEN">Open</SelectItem>
						<SelectItem value="REPLIED">Replied</SelectItem>
						<SelectItem value="CLOSED">Closed</SelectItem>
					</SelectContent>
				</Select>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<MessageSquare className="h-5 w-5" />
						Customer Inquiries & Offers
					</CardTitle>
				</CardHeader>
				<CardContent>
					{loading && !result ? (
						<div className="flex justify-center py-12">
							<Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
						</div>
					) : !result?.data || result.data.length === 0 ? (
						<div className="text-center py-12 text-muted-foreground">
							No inquiries found.
						</div>
					) : (
						<div className="space-y-4">
							{result.data.map((inq: any) => (
								<div
									key={inq.id}
									className="p-4 rounded-xl border border-foreground/10 bg-muted space-y-3"
								>
									<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
										<div>
											<div className="flex items-center gap-2">
												<h3 className="font-semibold text-foreground">
													{inq.name}
												</h3>
												{getStatusBadge(inq.status)}
											</div>
											<Link
												href={`/cars/${inq.carId}`}
												className="text-sm text-muted-foreground hover:underline"
											>
												{inq.car.year} {inq.car.make} {inq.car.model} (
												{formatCurrency(inq.car.price)})
											</Link>
										</div>

										<Select
											value={inq.status}
											onValueChange={(val) =>
												handleStatusChange(inq.id, val as Inquiry_Status)
											}
											disabled={updating}
										>
											<SelectTrigger className="w-36 h-8">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="OPEN">Open</SelectItem>
												<SelectItem value="REPLIED">Replied</SelectItem>
												<SelectItem value="CLOSED">Closed</SelectItem>
											</SelectContent>
										</Select>
									</div>

									{inq.offerAmount && (
										<p className="text-sm font-semibold text-emerald-700 bg-emerald-500/15 inline-block px-2.5 py-1 rounded-md">
											Offer: {formatCurrency(inq.offerAmount)}
										</p>
									)}

									<p className="text-sm text-foreground bg-muted p-3 rounded-lg">
										{inq.message}
									</p>

									<div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
										<span className="flex items-center gap-1">
											<Mail className="h-3.5 w-3.5" />
											{inq.email}
										</span>
										{inq.phone && (
											<span className="flex items-center gap-1">
												<Phone className="h-3.5 w-3.5" />
												{inq.phone}
											</span>
										)}
										<span>
											{format(new Date(inq.createdAt), "MMM d, yyyy h:mm a")}
										</span>
									</div>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
};

export default InquiriesList;
