"use client";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	getDealershipInfo,
	saveWorkingHours,
	getUsers,
	updateUserRole,
} from "@/actions/settings";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import useFetch from "@/hooks/use-fetch";
import {
	Clock,
	Loader2,
	Save,
	Search,
	Shield,
	User,
	Users,
	UserX,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "@/components/liquid-glass/glass-toast";

const DAYS = [
	{ value: "MONDAY", label: "Monday" },
	{ value: "TUESDAY", label: "Tuesday" },
	{ value: "WEDNESDAY", label: "Wednesday" },
	{ value: "THURSDAY", label: "Thursday" },
	{ value: "FRIDAY", label: "Friday" },
	{ value: "SATURDAY", label: "Saturday" },
	{ value: "SUNDAY", label: "Sunday" },
];

const SettingsForm = () => {
	const [workingHours, setWorkingHours] = useState(
		DAYS.map((day) => ({
			day_of_week: day.value,
			open_time: "09:00",
			close_time: "18:00",
			is_open: day.value !== "SUNDAY",
		}))
	);

	const [userSearch, setUserSearch] = useState("");

	const {
		loading: fetchingSettings,
		fn: fetchDealershipInfo,
		data: settingsData,
		error: settingsError,
	} = useFetch(getDealershipInfo);

	useEffect(() => {
		if (settingsData?.success && settingsData.data) {
			const dealership = settingsData.data;

			if (dealership.working_hours.length > 0) {
				const mappedHours = DAYS.map((day) => {
					const hourData = dealership.working_hours.find(
						(h: any) => h.day_of_week === day.value
					);
					if (hourData) {
						return {
							day_of_week: hourData.day_of_week,
							open_time: hourData.open_time,
							close_time: hourData.close_time,
							is_open: hourData.is_open,
						};
					}

					// Default values if no working hour is found
					return {
						day_of_week: day.value,
						open_time: "09:00",
						close_time: "18:00",
						is_open: day.value !== "SUNDAY",
					};
				});
				setWorkingHours(mappedHours);
			}
		}
	}, [settingsData]);

	const {
		loading: savingHours,
		fn: saveHours,
		data: saveResult,
		error: saveError,
	} = useFetch(saveWorkingHours);

	const {
		loading: fetchingUsers,
		fn: fetchUsers,
		data: usersData,
		error: usersError,
	} = useFetch(getUsers);

	const {
		loading: updatingRole,
		fn: updateRole,
		data: updateRoleResult,
		error: updateRoleError,
	} = useFetch(updateUserRole);

	useEffect(() => {
		if (settingsError) {
			toast.error("Failed to load dealership settings");
		}
		if (saveError) {
			toast.error(`Failed to save working hours: ${saveError.message}`);
		}
		if (usersError) {
			toast.error("Failed to load users.");
		}
		if (updateRoleError) {
			toast.error(`Failed to update user role: ${updateRoleError.message}`);
		}
	}, [settingsError, saveError, usersError, updateRoleError]);

	useEffect(() => {
		fetchDealershipInfo();
		fetchUsers();
	}, []);

	const handleWorkingHourChange = (
		index: number,
		field: string,
		value: any
	) => {
		const updatedHours = [...workingHours];
		updatedHours[index] = {
			...updatedHours[index],
			[field]: value,
		};
		setWorkingHours(updatedHours);
	};
	const handleSaveHours = async () => {
		await saveHours(workingHours);
	};
	useEffect(() => {
		if (saveResult?.success) {
			toast.success("Working hours saved successfully");
			fetchDealershipInfo();
		}
		if (updateRoleResult?.success) {
			toast.success("User Role updated successfully");
			fetchUsers();
		}
	}, [saveResult, updateRoleResult]);

	const [roleChange, setRoleChange] = useState<any>(null);
	const handleMakeAdmin = (user) => setRoleChange({ user, role: "ADMIN" });
	const handleRemoveAdmin = (user) => setRoleChange({ user, role: "USER" });
	const confirmRoleChange = async () => {
		const { user, role } = roleChange;
		setRoleChange(null);
		await updateRole(user.id, role);
	};

	const filteredUsers = usersData?.success
		? usersData.data.filter(
				(user) =>
					user.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
					user.email?.toLowerCase().includes(userSearch.toLowerCase())
		  )
		: [];

	return (
		<div className="space-y-6">
			<Tabs defaultValue="hours" className="w-full">
				<TabsList>
					<TabsTrigger value="hours">
						<Clock className="h-4 w-4 mr-2" />
						Working Hours
					</TabsTrigger>
					<TabsTrigger value="admins">
						<Shield className="h-4 w-4 mr-2" />
						Admin Users
					</TabsTrigger>
				</TabsList>
				<TabsContent value="hours" className="space-y-6 mt-6">
					<Card>
						<CardHeader>
							<CardTitle>Working Hours</CardTitle>
							<CardDescription>
								Set your dealership's working hours for each day of the week.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								{DAYS.map((day, index) => {
									return (
										<div
											key={day.value}
											className="grid grid-cols-12 gap-4 items-center py-3 px-4 rounded-lg hover:bg-foreground/5"
										>
											<div className="col-span-3 md:col-span-2">
												<div className="font-medium">{day.label}</div>
											</div>
											<div className="col-span-9 md:col-span-2 flex items-center">
												<Checkbox
													id={`is-open-${day.value}`}
													checked={workingHours[index]?.is_open}
													onCheckedChange={(checked) => {
														handleWorkingHourChange(
															index,
															"is_open",
															checked === true
														);
													}}
												/>
												<Label
													htmlFor={`is-open-${day.value}`}
													className="ml-2 cursor-pointer"
												>
													{workingHours[index]?.is_open ? "Open" : "Close"}
												</Label>
											</div>
											{workingHours[index].is_open && (
												<>
													<div className="col-span-5 md:col-span-4">
														<div className="flex items-center">
															<Clock className="h-4 w-4 text-muted-foreground mr-2" />
															<Input
																type="time"
																value={workingHours[index]?.open_time}
																onChange={(e) =>
																	handleWorkingHourChange(
																		index,
																		"open_time",
																		e.target.value
																	)
																}
																className="text-sm"
															/>
														</div>
													</div>
													<div className="text-center col-span-1">to</div>
													<div className="col-span-5 md:col-span-3">
														<Input
															type="time"
															value={workingHours[index]?.close_time}
															onChange={(e) =>
																handleWorkingHourChange(
																	index,
																	"close_time",
																	e.target.value
																)
															}
															className="text-sm"
														/>
													</div>
												</>
											)}

											{!workingHours[index]?.is_open && (
												<div className="col-span-11 md:col-span-8 text-muted-foreground italic text-sm">
													Closed all day
												</div>
											)}
										</div>
									);
								})}
							</div>
							<div className="mt-6 flex justify-end">
								<Button onClick={handleSaveHours} disabled={!!savingHours}>
									{savingHours ? (
										<>
											<Loader2 className="mr-2 h-4 w-4 animate-spin" />
											Saving...
										</>
									) : (
										<>
											<Save className="mr-2 w-4 h-4" />
											Save Working Hours
										</>
									)}
								</Button>
							</div>
						</CardContent>
					</Card>
				</TabsContent>
				<TabsContent value="admins" className="space-y-6 mt-6">
					<Card>
						<CardHeader>
							<CardTitle>Admin Users</CardTitle>
							<CardDescription>
								Manage Users with admin privileges.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="mb-6 relative">
								<Input
									type="search"
									placeholder="Search users..."
									start={<Search className="h-4 w-4" />}
									className="w-full"
									value={userSearch}
									onChange={(e) => setUserSearch(e.target.value)}
								/>
							</div>
							{fetchingUsers ? (
								<div className="py-12 flex justify-center">
									<Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
								</div>
							) : usersData?.success && filteredUsers.length > 0 ? (
								<div>
									<Table>
										<TableHeader>
											<TableRow>
												<TableHead>User</TableHead>
												<TableHead>Email</TableHead>
												<TableHead>Role</TableHead>
												<TableHead className="text-right">Actions</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{filteredUsers.map((user) => {
												return (
													<TableRow key={user.id}>
														<TableCell className="font-medium">
															<div className="flex items-center gap-2">
																<div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center overflow-hidden relative">
																	{user.profile_picture ? (
																		<img
																			src={user.profile_picture}
																			alt={user.name || "User"}
																			className="w-full h-full object-cover"
																		/>
																	) : (
																		<Users className="h-4 w-4 text-muted-foreground" />
																	)}
																</div>
																<span>{user.name || "Unnamed User"}</span>
															</div>
														</TableCell>
														<TableCell>{user.email}</TableCell>
														<TableCell>
															<Badge
																className={
																	user.role === "ADMIN"
																		? "bg-green-800"
																		: "bg-muted"
																}
															>
																{user.role}
															</Badge>
														</TableCell>
														<TableCell className="text-right">
															{user.role === "ADMIN" ? (
																<Button
																	variant={"outline"}
																	size={"sm"}
																	className="text-red-700 hover:text-red-700"
																	onClick={() => handleRemoveAdmin(user)}
																	disabled={updatingRole}
																>
																	<UserX className="h-4 w-4 mr-2" /> Remove
																	Admin
																</Button>
															) : (
																<Button
																	variant={"outline"}
																	size={"sm"}
																	onClick={() => handleMakeAdmin(user)}
																	disabled={updatingRole}
																>
																	<Shield className="w-4 h-4 mr-2" /> Make Admin
																</Button>
															)}
														</TableCell>
													</TableRow>
												);
											})}
										</TableBody>
									</Table>
								</div>
							) : (
								<div className="py-12 text-center">
									<User className="h-12 w-12 text-muted-foreground/60 mx-auto mb-4" />
									<h3 className="text-lg font-medium text-foreground mb-1">
										No users found
									</h3>
									<p className="text-muted-foreground">
										{userSearch
											? "No users match your search criteria"
											: "There are no users registered yet!"}
									</p>
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
			<Dialog open={!!roleChange} onOpenChange={(open) => !open && setRoleChange(null)}>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle>
							{roleChange?.role === "ADMIN" ? "Give admin access?" : "Remove admin access?"}
						</DialogTitle>
						<DialogDescription>
							{roleChange?.role === "ADMIN"
								? `${roleChange?.user.name || roleChange?.user.email} will be able to manage the whole dealership.`
								: `${roleChange?.user.name || roleChange?.user.email} will lose access to the admin dashboard.`}
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button variant="outline" onClick={() => setRoleChange(null)}>Cancel</Button>
						<Button onClick={confirmRoleChange}>Confirm</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default SettingsForm;
