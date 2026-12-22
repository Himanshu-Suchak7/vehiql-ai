// Which icon colour reads best on a spot of a photo, the way iOS tints its
// controls: light over dark paint, dark over a bright sky.

export type Tone = "light" | "dark";

// The spot is given in the box's own pixels, for a photo drawn with object-cover.
export function iconTone(
	img: HTMLImageElement,
	box: { width: number; height: number },
	spot: { x: number; y: number; size: number }
): Tone {
	const scale = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight);
	const left = (box.width - img.naturalWidth * scale) / 2;
	const top = (box.height - img.naturalHeight * scale) / 2;

	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 8;
	const context = canvas.getContext("2d", { willReadFrequently: true });
	if (!context) return "dark";
	context.drawImage(
		img,
		(spot.x - left) / scale,
		(spot.y - top) / scale,
		spot.size / scale,
		spot.size / scale,
		0,
		0,
		8,
		8
	);
	try {
		const { data } = context.getImageData(0, 0, 8, 8);
		let sum = 0;
		for (let i = 0; i < data.length; i += 4) {
			sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
		}
		// Over a bright spot the icon is dark, over a dim one it is light. The
		// glass brightens what is behind it, so the cut sits below mid grey.
		return sum / (data.length / 4) > 115 ? "dark" : "light";
	} catch {
		// A photo from another site that did not allow reading.
		return "dark";
	}
}
