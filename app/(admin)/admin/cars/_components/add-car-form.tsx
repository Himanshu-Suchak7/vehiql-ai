"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "@/components/liquid-glass/glass-toast";
import { Camera, Loader2, Upload, X } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";

import { Input } from "@/components/ui/input";
import SpecInputs from "@/components/spec-inputs";
import { SPEC_FIELDS, type SpecKey } from "@/lib/specs";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import useFetch from "@/hooks/use-fetch";
import { addCar, processCarImageWithAI } from "@/actions/cars";
import { shrinkImage } from "@/lib/shrink-image";

const fuelTypes = ["Petrol", "Diesel", "Electric", "Hybrid", "Plug-in Hybrid", "CNG"];
const transmissions = ["Automatic", "Manual", "Semi-Automatic"];
const bodyTypes = [
	"SUV",
	"Sedan",
	"Hatchback",
	"Convertible",
	"Coupe",
	"Wagon",
	"Pickup",
];
const carStatuses = ["AVAILABLE", "UNAVAILABLE", "SOLD"];

const AddCarForm = () => {
	const router = useRouter();
	const [activeTab, setActiveTab] = useState("ai");
	const [uploadedImages, setUploadedImage] = useState<string[]>([]);
	const [imageError, setImageError] = useState("");
	const [imagePreview, setImagePreview] = useState<string | null>(null);
	const [uploadedAiImages, setUploadedAiImages] = useState<File | null>(null);
	const EMPTY_SPECS = Object.fromEntries(
		SPEC_FIELDS.map((field) => [field.key, ""])
	) as Record<SpecKey, string>;


	const carFormSchema = z.object({
		make: z.string().min(1, "Make is required"),
		model: z.string().min(1, "Model is required"),
		year: z.string().refine((val) => {
			const year = parseInt(val);
			return (
				!isNaN(year) && year >= 1900 && year <= new Date().getFullYear() + 1
			);
		}, "Valid year is required"),
		price: z.string().min(1, "Price is required"),
		mileage: z.string().min(1, "Mileage is required"),
		color: z.string().min(1, "Color is required"),
		fuelType: z.string().min(1, "Fuel Type is required"),
		transmission: z.string().min(1, "Transmission is required"),
		bodyType: z.string().min(1, "Body Type is required"),
		seats: z.string().optional(),
		...(Object.fromEntries(
			SPEC_FIELDS.map((field) => [field.key, z.string().optional()])
		) as Record<SpecKey, z.ZodOptional<z.ZodString>>),
		description: z.string().min(10, "Description must be 10 words long"),
		status: z.enum(["AVAILABLE", "UNAVAILABLE", "SOLD"]),
		featured: z.boolean().default(false),
	});

	const {
		register,
		setValue,
		getValues,
		formState: { errors },
		handleSubmit,
		watch,
	} = useForm({
		resolver: zodResolver(carFormSchema),
		defaultValues: {
			make: "",
			model: "",
			year: "",
			price: "",
			mileage: "",
			color: "",
			fuelType: "",
			transmission: "",
			bodyType: "",
			seats: "",
			...EMPTY_SPECS,
			description: "",
			status: "AVAILABLE",
			featured: false,
		},
	});

	const onAiDrop = (acceptedFiles) => {
		const file = acceptedFiles[0];

		if (file) {
			if (file.size > 4 * 1024 * 1024) {
				toast.error("Image size must be less than 4MB.");
				return;
			}
			setUploadedAiImages(file);

			const reader = new FileReader();
			reader.onload = (e) => {
				setImagePreview((e.target?.result as string) || null);
				toast.success("Image Uploaded Successfully.");
			};
			reader.readAsDataURL(file);
		}
	};

	const { getRootProps: getAiRootProps, getInputProps: getAiInputProps } =
		useDropzone({
			onDrop: onAiDrop,
			accept: {
				"image/*": [".jpeg", ".jpg", ".png", ".webp"],
			},
			maxFiles: 1,
			multiple: false,
		});

	const {
		loading: processImageLoading,
		fn: processImageFn,
		data: processImageResult,
		error: processImageError,
	} = useFetch(processCarImageWithAI);

	const processWithAi = async () => {
		if (!uploadedAiImages) {
			toast.error("Please upload an image first");
			return;
		}
		await processImageFn(uploadedAiImages);
	};

	useEffect(() => {
		if (processImageError) {
			toast.error(processImageError.message || "Failed to upload car");
		}
	}, [processImageError]);

	useEffect(() => {
		if (processImageResult?.success) {
			const carDetails = processImageResult.data;

			setValue("make", carDetails.make);
			setValue("model", carDetails.model);
			setValue("year", carDetails.year);
			setValue("color", carDetails.color);
			setValue("bodyType", carDetails.bodyType);
			setValue("fuelType", carDetails.fuelType);
			setValue("price", carDetails.price);
			setValue("mileage", carDetails.mileage);
			setValue("transmission", carDetails.transmission);
			setValue("description", carDetails.description);
			SPEC_FIELDS.forEach((field) =>
				setValue(field.key, String(carDetails[field.key] ?? ""))
			);

			// Add the image to the uploaded images
			if (uploadedAiImages) {
				const reader = new FileReader();
				reader.onload = (e) => {
					const result = e.target?.result;
					if (typeof result === "string") {
						setUploadedImage((prev) => [...prev, result]);
					}
				};
				reader.readAsDataURL(uploadedAiImages);
			}

			toast.success("Successfully extracted car details", {
				description: `Detected ${carDetails.year} ${carDetails.make} ${
					carDetails.model
				} with ${Math.round(carDetails.confidence * 100)}% confidence`,
			});

			// Switch to manual tab for the user to review and fill in missing details
			setActiveTab("manual");
		}
	}, [processImageResult, setValue, uploadedAiImages]);

	const {
		data: addCarResult,
		loading: addCarLoading,
		fn: addCarFn,
	} = useFetch(addCar);

	useEffect(() => {
		console.log("addCarResult:", addCarResult);
		if (addCarResult?.success) {
			toast.success("Car added successfully");
			router.push("/admin/cars");
		}
	}, [addCarResult, router]);

	async function onSubmit(data) {
		if (uploadedImages.length === 0) {
			setImageError("Please Upload at-least one image!");
			return;
		}
		// console.log(data, uploadedImages);
		const carData = {
			...data,
			year: parseInt(data.year),
			price: parseFloat(data.price),
			mileage: parseInt(data.mileage),
			seats: data.seats ? parseInt(data.seats) : null,
		};

		console.log("Submitting car data:", carData);
		const result = await addCarFn({
			carData,
			images: uploadedImages,
		});
		console.log("addCarFn result:", result);
	}

	const onMultiImagesDrop = (acceptedFiles) => {
		const validFiles = acceptedFiles.filter((file) => {
			if (file.size > 5 * 1024 * 1024) {
				toast.error(`${file.name} exceeds 5MB limit and will be skipped`);
				return false;
			}
			return true;
		});

		if (validFiles.length === 0) return;
		Promise.all(validFiles.map((file) => shrinkImage(file)))
			.then((images) => {
				setUploadedImage((prev) => [...prev, ...images]);
				setImageError("");
				toast.success(`Successfully Uploaded ${images.length} images`);
			})
			.catch(() => toast.error("Could not read one of those photos"));
	};

	const {
		getRootProps: getMultiImageRootProps,
		getInputProps: getMultiImageInputProps,
	} = useDropzone({
		onDrop: onMultiImagesDrop,
		accept: {
			"image/*": [".jpeg", ".jpg", ".png", ".webp"],
		},
		multiple: true,
	});

	const removeImage = (index) => {
		setUploadedImage((prev) => prev.filter((_, i) => i !== index));
	};
	return (
		<div>
			<Tabs
				defaultValue="ai"
				value={activeTab}
				onValueChange={setActiveTab}
				className="mt-6"
			>
				<TabsList className="grid w-full grid-cols-2">
					<TabsTrigger value="manual">Manual Entry</TabsTrigger>
					<TabsTrigger value="ai">AI Upload</TabsTrigger>
				</TabsList>
				<TabsContent value="manual" className="mt-6">
					<Card>
						<CardHeader>
							<CardTitle>Car Details</CardTitle>
							<CardDescription>
								Enter the details of the car you want to add.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
									<div className="space-y-2">
										<Label htmlFor="make">Make</Label>
										<Input
											id="make"
											{...register("make")}
											placeholder="e.g. Toyota"
											className={errors.make ? "border-red-500" : ""}
										/>
										{errors.make && (
											<p className="text-xs text-red-500">
												{errors.make.message}
											</p>
										)}
									</div>

									<div className="space-y-2">
										<Label htmlFor="make">Model</Label>
										<Input
											id="model"
											{...register("model")}
											placeholder="e.g. Camry"
											className={errors.model ? "border-red-500" : ""}
										/>
										{errors.model && (
											<p className="text-xs text-red-500">
												{errors.model.message}
											</p>
										)}
									</div>

									<div className="space-y-2">
										<Label htmlFor="year">Year</Label>
										<Input
											id="year"
											{...register("year")}
											placeholder="e.g. 2022"
											className={errors.year ? "border-red-500" : ""}
										/>
										{errors.year && (
											<p className="text-xs text-red-500">
												{errors.year.message}
											</p>
										)}
									</div>

									<div className="space-y-2">
										<Label htmlFor="price">Price (₹)</Label>
										<Input
											id="price"
											{...register("price")}
											placeholder="e.g. 25000"
											className={errors.price ? "border-red-500" : ""}
										/>
										{errors.price && (
											<p className="text-xs text-red-500">
												{errors.price.message}
											</p>
										)}
									</div>

									<div className="space-y-2">
										<Label htmlFor="mileage">KM driven</Label>
										<Input
											id="mileage"
											{...register("mileage")}
											placeholder="e.g. 15000"
											className={errors.mileage ? "border-red-500" : ""}
										/>
										{errors.year && (
											<p className="text-xs text-red-500">
												{errors.mileage?.message}
											</p>
										)}
									</div>

									<div className="space-y-2">
										<Label htmlFor="color">Color</Label>
										<Input
											id="color"
											{...register("color")}
											placeholder="e.g. Blue"
											className={errors.color ? "border-red-500" : ""}
										/>
										{errors.color && (
											<p className="text-xs text-red-500">
												{errors.color.message}
											</p>
										)}
									</div>

									<div className="space-y-2">
										<Label htmlFor="fuelType">Fuel Type</Label>
										<Select
											onValueChange={(value) => setValue("fuelType", value)}
											defaultValue={getValues("fuelType")}
										>
											<SelectTrigger
												className={errors.fuelType ? "border-red-500" : ""}
											>
												<SelectValue placeholder="Select Fuel Type" />
											</SelectTrigger>
											<SelectContent>
												{fuelTypes.map((type) => {
													return (
														<SelectItem key={type} value={type}>
															{type}
														</SelectItem>
													);
												})}
											</SelectContent>
										</Select>
										{errors.fuelType && (
											<p className="text-xs text-red-500">
												{errors.fuelType.message}
											</p>
										)}
									</div>

									<div className="space-y-2">
										<Label htmlFor="transmission">Transmission</Label>
										<Select
											onValueChange={(value) => setValue("transmission", value)}
											defaultValue={getValues("transmission")}
										>
											<SelectTrigger
												className={errors.transmission ? "border-red-500" : ""}
											>
												<SelectValue placeholder="Select Transmission" />
											</SelectTrigger>
											<SelectContent>
												{transmissions.map((type) => {
													return (
														<SelectItem key={type} value={type}>
															{type}
														</SelectItem>
													);
												})}
											</SelectContent>
										</Select>
										{errors.transmission && (
											<p className="text-xs text-red-500">
												{errors.transmission.message}
											</p>
										)}
									</div>

									<div className="space-y-2">
										<Label htmlFor="bodyType">Fuel Type</Label>
										<Select
											onValueChange={(value) => setValue("bodyType", value)}
											defaultValue={getValues("bodyType")}
										>
											<SelectTrigger
												className={errors.bodyType ? "border-red-500" : ""}
											>
												<SelectValue placeholder="Select Body Type" />
											</SelectTrigger>
											<SelectContent>
												{bodyTypes.map((type) => {
													return (
														<SelectItem key={type} value={type}>
															{type}
														</SelectItem>
													);
												})}
											</SelectContent>
										</Select>
										{errors.bodyType && (
											<p className="text-xs text-red-500">
												{errors.bodyType.message}
											</p>
										)}
									</div>

									<div className="space-y-2">
										<Label htmlFor="seats">
											Number of Seats{" "}
											<span className="text-sm text-muted-foreground">(Optional)</span>
										</Label>
										<Input
											id="seats"
											{...register("seats")}
											placeholder="e.g. 5"
										/>
									</div>

									<div className="space-y-3 md:col-span-full">

										<p className="eyebrow">Performance (optional)</p>

										<SpecInputs

											values={Object.fromEntries(

												SPEC_FIELDS.map((field) => [field.key, watch(field.key) as string])

											)}

											onChange={(key, value) => setValue(key, value)}

										/>

									</div>

									<div className="space-y-2">
										<Label htmlFor="status">Status</Label>
										<Select
											onValueChange={(value) =>
												setValue(
													"status",
													value as "AVAILABLE" | "UNAVAILABLE" | "SOLD"
												)
											}
											defaultValue={getValues("status")}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select Status" />
											</SelectTrigger>
											<SelectContent>
												{carStatuses.map((status) => {
													return (
														<SelectItem key={status} value={status}>
															{status.charAt(0) + status.slice(1).toLowerCase()}
														</SelectItem>
													);
												})}
											</SelectContent>
										</Select>
									</div>
								</div>
								<div className="space-y-2">
									<Label htmlFor="description">Description</Label>
									<Textarea
										id="description"
										{...register("description")}
										placeholder="Enter detailed description of the car..."
										className={`min-h-32 ${
											errors.description ? "border-red-500" : ""
										}`}
									/>
									{errors.description && (
										<p className="text-xs text-red-500">
											{errors.description.message}
										</p>
									)}
								</div>
								<div className="flex items-start space-x-3 space-y-0 rounded-md border p-4">
									<Checkbox
										id="featured"
										checked={watch("featured")}
										onCheckedChange={(checked) =>
											setValue("featured", checked === true)
										}
									/>
									<div className="space-y-1 leading-none">
										<Label htmlFor="featured">Feature this Car</Label>
										<p className="text-sm text-muted-foreground">
											Featured cars appear on homepage
										</p>
									</div>
								</div>

								<div>
									<Label
										htmlFor="images"
										className={imageError ? "text-red-500" : ""}
									>
										Images{" "}
										{imageError && <span className="text-red-500">*</span>}
									</Label>
									<div
										{...getMultiImageRootProps()}
										className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-foreground/5 transition mt-2 ${
											imageError ? "border-red-500" : "border-foreground/10"
										}`}
									>
										<input {...getMultiImageInputProps()} />
										<div className="flex flex-col items-center justify-center">
											<Upload className="h-12 w-12 text-muted-foreground mb-3" />
											<p className="text-sm text-muted-foreground mb-2">
												Drag & drop or click to upload multiple images
											</p>
											<p className="text-muted-foreground text-xs mt-1">
												Supports: JPG, JPEG, PNG, WEBP (max 5MB)
											</p>
										</div>
									</div>
									{imageError && (
										<p className="text-xs text-red-500 mt-1">{imageError}</p>
									)}
									{uploadedImages.length > 0 && (
										<div className="mt-4">
											<h3 className="text-sm font-medium mb-2">
												Uploaded Images ({uploadedImages.length})
											</h3>
											<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
												{uploadedImages.map((image, index) => {
													return (
														<div key={index} className="relative group">
															<Image
																src={image}
																alt={`Car Image ${index + 1}`}
																height={50}
																width={50}
																className="h-28 w-full object-cover rounded-md"
																priority
															/>
															<Button
																type="button"
																size={"icon"}
																variant={"destructive"}
																className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
																onClick={() => removeImage(index)}
															>
																<X className="h-3 w-3" />
															</Button>
														</div>
													);
												})}
											</div>
										</div>
									)}
									<Button
										type="submit"
										className="w-full md:w-auto mt-4"
										disabled={addCarLoading}
									>
										{addCarLoading ? (
											<>
												<Loader2 className="mr-2 h-4 w-4 animate-spin" /> Adding
												Car...
											</>
										) : (
											"Add Car"
										)}
									</Button>
								</div>
							</form>
						</CardContent>
					</Card>
				</TabsContent>
				<TabsContent value="ai" className="mt-6">
					<Card>
						<CardHeader>
							<CardTitle>AI-Powered Car Details Extraction</CardTitle>
							<CardDescription>
								Upload an image of a car and let Gemini AI extracts its details
								for you.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-6">
								<div>
									{imagePreview ? (
										<div className="flex flex-col items-center">
											<img
												src={imagePreview}
												alt="Car Preview"
												className="max-h-56 max-w-full object-contain mb-4"
											/>
											<div className="flex gap-2">
												<Button
													variant={"outline"}
													size={"sm"}
													onClick={() => {
														setImagePreview(null);
														setUploadedAiImages(null);
													}}
												>
													Remove
												</Button>
												<Button
													size={"sm"}
													onClick={processWithAi}
													disabled={processImageLoading}
												>
													{processImageLoading ? (
														<>
															<Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
															Processing...
														</>
													) : (
														<>
															<Camera className="mr-2 h-4 w-4" /> Extract
															Details
														</>
													)}
												</Button>
											</div>
										</div>
									) : (
										<div className="border-2 border-dashed rounded-lg p-6 text-center">
											<div
												{...getAiRootProps()}
												className="cursor-pointer p-2 hover:bg-foreground/5 rounded-md transition"
											>
												<input {...getAiInputProps()} />
												<div className="flex flex-col items-center justify-center">
													<Camera className="h-12 w-12 text-muted-foreground mb-2" />
													<p className="text-muted-foreground text-sm">
														Drag & drop a car image or click to select
													</p>
													<p className="text-muted-foreground text-xs mt-1">
														Supports: JPG, JPEG, PNG, WebP (max 5MB)
													</p>
												</div>
											</div>
										</div>
									)}
								</div>
								<div className="bg-muted p-4 rounded-md">
									<h3 className="font-medium mb-2">How it works</h3>
									<ol className="space-y-2 text-sm text-muted-foreground list-decimal pl-4">
										<li>Upload a clear image of the car</li>
										<li>Click "Extract Details" to analyze with Gemini AI</li>
										<li>Review the extracted information</li>
										<li>Fill in any missing details manually</li>
										<li>Add the car to your inventory</li>
									</ol>
								</div>

								<div className="bg-amber-500/15 p-4 rounded-md">
									<h3 className="font-medium text-amber-700 mb-1">
										Tips for best results
									</h3>
									<ul className="space-y-1 text-sm text-amber-700">
										<li>• Use clear, well-lit images</li>
										<li>• Try to capture the entire vehicle</li>
										<li>• For difficult models, use multiple views</li>
										<li>• Always verify AI-extracted information</li>
									</ul>
								</div>
							</div>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
};

export default AddCarForm;
