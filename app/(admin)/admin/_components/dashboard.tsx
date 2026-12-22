"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
	Calendar,
	Car,
	CheckCircle,
	Clock,
	IndianRupee,
	Info,
	Plus,
	TrendingUp,
	XCircle,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface DashboardProps {
	initialData: {
		success: boolean;
		error?: string;
		data?: {
			cars: {
				total: number;
				available: number;
				sold: number;
				unavailable: number;
				featured: number;
			};
			testDrives: {
				total: number;
				pending: number;
				confirmed: number;
				completed: number;
				cancelled: number;
				noShow: number;
				conversionRate: number;
			};
		};
	};
}

const Dashboard = ({ initialData }: DashboardProps) => {
	const [activeTab, setActiveTab] = useState("overview");

	if (!initialData || !initialData.success || !initialData.data) {
		return (
			<Alert variant="destructive">
				<Info className="h-4 w-4" />
				<AlertTitle>Error</AlertTitle>
				<AlertDescription>
					{initialData?.error || "Failed to load dashboard data"}
				</AlertDescription>
			</Alert>
		);
	}

	const { cars, testDrives } = initialData.data;

	return (
		<div className="space-y-6">
			<div className="flex flex-wrap gap-3 justify-end">
				<Link href="/admin/cars/create">
					<Button className="flex items-center gap-2">
						<Plus className="h-4 w-4" />
						Add New Car
					</Button>
				</Link>
				<Link href="/admin/cars">
					<Button variant="outline">Manage Cars</Button>
				</Link>
				<Link href="/admin/settings">
					<Button variant="outline">Dealership Settings</Button>
				</Link>
			</div>

			<Tabs
				defaultValue="overview"
				value={activeTab}
				onValueChange={setActiveTab}
			>
				<TabsList>
					<TabsTrigger value="overview">Overview</TabsTrigger>
					<TabsTrigger value="test-drives">Test Drives</TabsTrigger>
				</TabsList>

				<TabsContent value="overview" className="space-y-6 mt-4">
					<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
						<Card>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">Total Cars</CardTitle>
								<Car className="h-4 w-4 text-muted-foreground" />
							</CardHeader>
							<CardContent>
								<div className="display text-3xl md:text-4xl">{cars.total}</div>
								<p className="text-xs text-muted-foreground">
									{cars.available} available, {cars.sold} sold
								</p>
							</CardContent>
						</Card>

						<Card>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">
									Test Drives
								</CardTitle>
								<Calendar className="h-4 w-4 text-muted-foreground" />
							</CardHeader>
							<CardContent>
								<div className="display text-3xl md:text-4xl">{testDrives.total}</div>
								<p className="text-xs text-muted-foreground">
									{testDrives.pending} pending, {testDrives.confirmed} confirmed
								</p>
							</CardContent>
						</Card>

						<Card>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">
									Conversion Rate
								</CardTitle>
								<TrendingUp className="h-4 w-4 text-muted-foreground" />
							</CardHeader>
							<CardContent>
								<div className="display text-3xl md:text-4xl">
									{testDrives.conversionRate}%
								</div>
								<p className="text-xs text-muted-foreground">
									From completed test drives to sales
								</p>
							</CardContent>
						</Card>

						<Card>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">Cars Sold</CardTitle>
								<IndianRupee className="h-4 w-4 text-muted-foreground" />
							</CardHeader>
							<CardContent>
								<div className="display text-3xl md:text-4xl">{cars.sold}</div>
								<p className="text-xs text-muted-foreground">
									{cars.total > 0
										? ((cars.sold / cars.total) * 100).toFixed(1)
										: "0"}
									% of inventory
								</p>
							</CardContent>
						</Card>
					</div>

					<Card>
						<CardHeader>
							<CardTitle>Dealership Summary</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div className="bg-muted p-4 rounded-lg">
										<h3 className="font-medium text-sm mb-2">Car Inventory</h3>
										<div className="flex items-center">
											<div className="w-full bg-muted rounded-full h-2.5">
												<div
													className="bg-green-600 h-2.5 rounded-full"
													style={{
														width: `${
															cars.total > 0
																? (cars.available / cars.total) * 100
																: 0
														}%`,
													}}
												/>
											</div>
											<span className="ml-2 text-sm font-medium">
												{cars.total > 0
													? ((cars.available / cars.total) * 100).toFixed(0)
													: 0}
												%
											</span>
										</div>
										<p className="text-xs text-muted-foreground mt-2">
											Available inventory capacity ({cars.featured} featured,{" "}
											{cars.unavailable} unavailable)
										</p>
									</div>

									<div className="bg-muted p-4 rounded-lg">
										<h3 className="font-medium text-sm mb-2">
											Test Drive Completion
										</h3>
										<div className="flex items-center">
											<div className="w-full bg-muted rounded-full h-2.5">
												<div
													className="bg-primary h-2.5 rounded-full"
													style={{
														width: `${
															testDrives.total > 0
																? (testDrives.completed / testDrives.total) *
																  100
																: 0
														}%`,
													}}
												/>
											</div>
											<span className="ml-2 text-sm font-medium">
												{testDrives.total > 0
													? (
															(testDrives.completed / testDrives.total) *
															100
													  ).toFixed(0)
													: 0}
												%
											</span>
										</div>
										<p className="text-xs text-muted-foreground mt-2">
											Completed test drives out of {testDrives.total} total
										</p>
									</div>
								</div>

								<div className="grid grid-cols-3 gap-4 mt-4">
									<div className="text-center p-3 bg-ice/10 rounded-lg">
										<span className="text-xl font-bold text-ice">
											{cars.sold}
										</span>
										<p className="text-xs text-muted-foreground mt-1">Cars Sold</p>
									</div>
									<div className="text-center p-3 bg-amber-500/15 rounded-lg">
										<span className="text-xl font-bold text-amber-700">
											{testDrives.pending + testDrives.confirmed}
										</span>
										<p className="text-xs text-muted-foreground mt-1">
											Upcoming Test Drives
										</p>
									</div>
									<div className="text-center p-3 bg-green-500/15 rounded-lg">
										<span className="text-xl font-bold text-emerald-700">
											{cars.available}
										</span>
										<p className="text-xs text-muted-foreground mt-1">
											Available Inventory
										</p>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="test-drives" className="space-y-6 mt-4">
					<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
						<Card>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">
									Total Bookings
								</CardTitle>
								<Calendar className="h-4 w-4 text-muted-foreground" />
							</CardHeader>
							<CardContent>
								<div className="display text-3xl md:text-4xl">{testDrives.total}</div>
							</CardContent>
						</Card>

						<Card>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">Pending</CardTitle>
								<Clock className="h-4 w-4 text-amber-500" />
							</CardHeader>
							<CardContent>
								<div className="display text-3xl md:text-4xl">{testDrives.pending}</div>
								<p className="text-xs text-muted-foreground">
									{testDrives.total > 0
										? ((testDrives.pending / testDrives.total) * 100).toFixed(1)
										: 0}
									% of bookings
								</p>
							</CardContent>
						</Card>

						<Card>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">Confirmed</CardTitle>
								<CheckCircle className="h-4 w-4 text-green-500" />
							</CardHeader>
							<CardContent>
								<div className="display text-3xl md:text-4xl">{testDrives.confirmed}</div>
								<p className="text-xs text-muted-foreground">
									{testDrives.total > 0
										? ((testDrives.confirmed / testDrives.total) * 100).toFixed(
												1
										  )
										: 0}
									% of bookings
								</p>
							</CardContent>
						</Card>

						<Card>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">Completed</CardTitle>
								<CheckCircle className="h-4 w-4 text-ice" />
							</CardHeader>
							<CardContent>
								<div className="display text-3xl md:text-4xl">{testDrives.completed}</div>
								<p className="text-xs text-muted-foreground">
									{testDrives.total > 0
										? ((testDrives.completed / testDrives.total) * 100).toFixed(
												1
										  )
										: 0}
									% of bookings
								</p>
							</CardContent>
						</Card>

						<Card>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">
									Cancelled / No-Show
								</CardTitle>
								<XCircle className="h-4 w-4 text-red-500" />
							</CardHeader>
							<CardContent>
								<div className="display text-3xl md:text-4xl">
									{testDrives.cancelled + testDrives.noShow}
								</div>
								<p className="text-xs text-muted-foreground">
									{testDrives.cancelled} cancelled, {testDrives.noShow} no-show
								</p>
							</CardContent>
						</Card>
					</div>
				</TabsContent>
			</Tabs>
		</div>
	);
};

export default Dashboard;
