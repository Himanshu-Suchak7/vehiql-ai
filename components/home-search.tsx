"use client";

import { GlassInput } from "@/components/liquid-glass/glass-input";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { Camera, Loader2, Search, Upload, X } from "lucide-react";
import { processImageSearch } from "@/actions/home";
import { GlassButton } from "@/components/liquid-glass";
import {
	GlassPopover,
	GlassPopoverContent,
	GlassPopoverTitle,
	GlassPopoverTrigger,
} from "@/components/liquid-glass/glass-popover";
import { toast } from "@/components/liquid-glass/glass-toast";
import useFetch from "@/hooks/use-fetch";

const HomeSearch = () => {
	const [searchTerm, setSearchTerm] = useState("");
	const [imagePreview, setImagePreview] = useState("");
	const [searchImage, setSearchImage] = useState<File | null>(null);
	const [isUploading, setIsUploading] = useState(false);

	const router = useRouter();

	const {
		loading: isProcessing,
		fn: processImageFn,
		data: processResult,
		error: processError,
	} = useFetch(processImageSearch);

	const handleTextSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!searchTerm.trim()) {
			toast.error("Enter a make, model, or keyword");
			return;
		}
		router.push(`/cars?search=${encodeURIComponent(searchTerm.trim())}`);
	};

	const handleImageSearch = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!searchImage) {
			toast.error("Upload a vehicle photo first");
			return;
		}
		await processImageFn(searchImage);
	};

	useEffect(() => {
		if (processError) {
			toast.error(
				"Failed to analyze image: " + (processError.message || "Unknown Error")
			);
		}
	}, [processError]);

	useEffect(() => {
		if (processResult?.success) {
			const params = new URLSearchParams();
			if (processResult.data.make) params.set("make", processResult.data.make);
			if (processResult.data.bodyType)
				params.set("bodyType", processResult.data.bodyType);
			if (processResult.data.color) params.set("color", processResult.data.color);
			router.push(`/cars?${params.toString()}`);
		}
	}, [processResult, router]);

	const onDrop = (acceptedFiles: File[]) => {
		const file = acceptedFiles[0];
		if (!file) return;

		if (file.size > 5 * 1024 * 1024) {
			toast.error("Image size must be under 5MB");
			return;
		}

		setIsUploading(true);
		setSearchImage(file);

		const reader = new FileReader();
		reader.onloadend = () => {
			setImagePreview((reader.result as string) || "");
			setIsUploading(false);
		};
		reader.onerror = () => {
			setIsUploading(false);
			toast.error("Failed to read image");
		};
		reader.readAsDataURL(file);
	};

	const { getRootProps, getInputProps, isDragActive } = useDropzone({
		onDrop,
		accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
		maxFiles: 1,
	});

	return (
		<div className="w-full max-w-2xl mx-auto">
			<form onSubmit={handleTextSubmit} className="flex min-w-0 items-center gap-2">
				<GlassInput
						id="home-search-input"
						name="search"
						aria-label="Search cars"
						placeholder="Porsche, Model 3, SUV..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						start={<Search className="h-4 w-4" />}
					clearable={false}
					size="lg"
					className="min-w-0 flex-1"
				/>
				<GlassButton type="submit" material="tinted" className="shrink-0 bg-primary px-4 text-white">
					Search
				</GlassButton>
			</form>

			<div className="mt-3 flex justify-center">
				<GlassPopover>
					<GlassPopoverTrigger className="h-auto min-h-14 w-full max-w-sm justify-start whitespace-normal py-2 pl-2 pr-5 text-left">
						<span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
							<Camera className="size-5" />
						</span>
						<span className="min-w-0 flex-1">
							<span className="block text-sm font-bold">Search by photo</span>
							<span className="block text-xs text-muted-foreground">
								Snap any car, AI finds matches
							</span>
						</span>
						<span className="shrink-0 rounded-full bg-foreground px-2 py-0.5 text-[11px] font-bold text-background">
							AI
						</span>
					</GlassPopoverTrigger>
					<GlassPopoverContent className="w-[min(22rem,calc(100vw-1.5rem))] text-left">
						<GlassPopoverTitle>Search by photo</GlassPopoverTitle>
					<form onSubmit={handleImageSearch} className="space-y-3">
						{imagePreview ? (
							<div className="relative rounded-2xl overflow-hidden bg-muted p-3 flex items-center justify-between gap-3">
								<div className="flex items-center gap-3 min-w-0">
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={imagePreview}
										alt="Selected car"
										className="h-14 w-20 object-cover rounded-xl shrink-0"
									/>
									<div className="min-w-0">
										<p className="text-sm font-medium text-foreground truncate">
											{searchImage?.name}
										</p>
										<p className="text-xs text-muted-foreground">
											Ready for visual matching
										</p>
									</div>
								</div>
								<GlassButton
									type="button"
									aria-label="Remove photo"
									onClick={() => {
										setSearchImage(null);
										setImagePreview("");
									}}
									className="size-9 p-0"
								>
									<X className="h-4 w-4" />
								</GlassButton>
							</div>
						) : (
							<div
								{...getRootProps()}
								className="border border-dashed border-foreground/10 rounded-2xl p-6 text-center cursor-pointer hover:bg-foreground/5/[0.02] transition"
							>
								<input {...getInputProps()} />
								<Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
								<p className="text-sm font-medium text-foreground">
									{isDragActive
										? "Drop photo to match"
										: "Upload or snap a car photo"}
								</p>
								<p className="text-xs text-muted-foreground mt-1">
									Matches make, body type, and color • Max 5MB
								</p>
							</div>
						)}

						{imagePreview && (
							<GlassButton
								type="submit"
								disabled={Boolean(isUploading || isProcessing)}
								material="tinted"
								className="w-full bg-foreground text-white"
							>
								{isProcessing ? (
									<span className="flex items-center justify-center gap-2">
										<Loader2 className="h-4 w-4 animate-spin" />
										Analyzing vehicle...
									</span>
								) : (
									"Find Matching Cars"
								)}
							</GlassButton>
						)}
					</form>
					</GlassPopoverContent>
				</GlassPopover>
			</div>
		</div>
	);
};

export default HomeSearch;
