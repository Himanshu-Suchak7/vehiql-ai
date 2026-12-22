// Re-mounts on every navigation, which gives each screen its push-in.
export default function Template({ children }: { children: React.ReactNode }) {
	return <div className="page-enter">{children}</div>;
}
