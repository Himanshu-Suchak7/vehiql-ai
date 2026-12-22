import React from "react";

// The Redline mark: a rev counter whose needle draws the V. The dial takes the
// text colour; the accent defaults to the brand red.
export default function LogoMark({
	className,
	accent = "var(--redline)",
}: {
	className?: string;
	accent?: string;
}) {
	return (
		<svg viewBox="0 0 100 100" fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
			<path d="M21 76a39 39 0 1 1 58 0" stroke="currentColor" />
			<path d="M74 24a39 39 0 0 1 14 27" stroke={accent} />
			<path d="M32 40l18 32 22-38" stroke="currentColor" />
		</svg>
	);
}
