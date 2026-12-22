import LogoMark from "@/components/logo-mark";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { GlassButton } from "@/components/liquid-glass";
import LinkButton from "@/components/link-button";
import Advisor from "@/components/advisor";
import InstallPrompt from "@/components/install-prompt";
import { ArrowLeft, LayoutGrid } from "lucide-react";
import { checkUser } from "@/lib/checkUser";

// The bar is CSS glass and its buttons draw no glass canvas: canvas glass stacked
// here came out as warped, half-cut shapes on some screens.
const SOLID = {
	material: "tinted",
	still: true,
	className: "border border-foreground/10 bg-white text-foreground shadow-sm transition-colors hover:bg-foreground hover:text-white",
} as const;

const Header = async ({ isAdminPage = false }: { isAdminPage?: boolean }) => {
	const user = await checkUser();
	const isAdmin = user?.role === "ADMIN";

	return (
		<header
			data-site-header={isAdminPage ? "admin" : "public"}
			className="sticky top-0 z-40 w-full select-none px-3 pt-[calc(env(safe-area-inset-top)+0.5rem)] md:px-6">
			<nav>
<div className="border border-foreground/10 bg-white/85 shadow-lg backdrop-blur-xl backdrop-saturate-150 container mx-auto flex h-14 items-center justify-between gap-2 rounded-full pl-4 pr-2 md:h-16 md:pl-7 md:pr-3">
				<Link
					href={isAdminPage ? "/admin" : "/"}
					className="pressable flex min-w-0 items-center gap-2"
				>
					<LogoMark className="size-7 shrink-0 md:size-8" />
					{/* Narrow phones have room for the mark only. */}
					<span className="display text-lg max-[359px]:sr-only md:text-[22px]">
						Vehi<span className="text-redline">QL</span>
					</span>
					{isAdminPage && (
						<span className="rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest">
							Admin
						</span>
					)}
				</Link>

				{!isAdminPage && (
					<div className="hidden items-center gap-2 lg:flex">
						<LinkButton href="/cars" size="sm" {...SOLID}>Buy</LinkButton>
						<LinkButton href="/trade-in" size="sm" {...SOLID}>Trade in</LinkButton>
						<LinkButton href="/compare" size="sm" {...SOLID}>Compare</LinkButton>
						<Show when="signed-in">
							<LinkButton href="/saved-cars" size="sm" {...SOLID}>Saved</LinkButton>
							{!isAdmin && (
								<LinkButton href="/reservations" size="sm" {...SOLID}>Test drives</LinkButton>
							)}
						</Show>
					</div>
				)}

				<div className="flex shrink-0 items-center gap-2">
					{!isAdminPage && <InstallPrompt />}
					{!isAdminPage && <Advisor />}

					{isAdminPage ? (
						<LinkButton href="/" size="sm" {...SOLID}>
							<ArrowLeft className="size-4" />
							Back to app
						</LinkButton>
					) : (
						isAdmin && (
							<LinkButton href="/admin" size="sm" {...SOLID}>
								<LayoutGrid className="size-4" />
								Admin
							</LinkButton>
						)
					)}

					<Show when="signed-out">
						<SignInButton forceRedirectUrl="/">
							<GlassButton size="sm" material="tinted" still className="bg-primary text-white">
								Sign In
							</GlassButton>
						</SignInButton>
					</Show>

					<Show when="signed-in">
						<UserButton appearance={{ elements: { avatarBox: "w-9 h-9" } }} />
					</Show>
				</div>
			</div>
</nav>
		</header>
	);
};

export default Header;
