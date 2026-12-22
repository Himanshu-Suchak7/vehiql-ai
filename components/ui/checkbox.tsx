"use client";

import * as React from "react";
import { Checkbox as GlassCheckbox } from "@/components/liquid-glass/controls/Checkbox";

type CheckboxProps = {
	id?: string;
	checked?: boolean;
	onCheckedChange?: (checked: boolean) => void;
	disabled?: boolean;
	name?: string;
};

function Checkbox({ id, checked = false, onCheckedChange, ...props }: CheckboxProps) {
	// The glass control takes no id, so a <Label htmlFor> is wired up here.
	const attach = React.useCallback(
		(node: HTMLSpanElement | null) => {
			const control = node?.querySelector('[role="checkbox"]');
			if (control && id) control.id = id;
		},
		[id]
	);
	return (
		<span ref={attach} className="inline-flex">
			<GlassCheckbox
				{...props}
				label=""
				theme="light"
				color="#d92d14"
				checked={checked}
				onChange={onCheckedChange}
			/>
		</span>
	);
}

export { Checkbox };
