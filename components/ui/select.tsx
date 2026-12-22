"use client";

import * as React from "react";
import { GlassSelect, type GlassSelectOption } from "@/components/liquid-glass/glass-select";

// Shadcn's composed Select, read as the option list GlassSelect takes.
type SelectProps = {
	value?: string;
	defaultValue?: string;
	onValueChange?: (value: string) => void;
	disabled?: boolean;
	name?: string;
	children: React.ReactNode;
};

type PartProps = {
	children?: React.ReactNode;
	className?: string;
	placeholder?: string;
	value?: string;
	disabled?: boolean;
};

function Select({ children, onValueChange, ...props }: SelectProps) {
	const options: GlassSelectOption[] = [];
	let placeholder: string | undefined;
	let className: string | undefined;

	const walk = (nodes: React.ReactNode) => {
		React.Children.forEach(nodes, (node) => {
			if (!React.isValidElement<PartProps>(node)) return;
			if (node.type === SelectItem) {
				const { value, children, disabled } = node.props;
				options.push({ value: value as string, label: children, disabled });
				return;
			}
			if (node.type === SelectValue) placeholder = node.props.placeholder;
			if (node.type === SelectTrigger) className = node.props.className;
			walk(node.props.children);
		});
	};
	walk(children);

	return (
		<GlassSelect
			{...props}
			label={<span className="sr-only">{placeholder ?? "Select"}</span>}
			placeholder={placeholder}
			options={options}
			className={className}
			onValueChange={(value) => value !== null && onValueChange?.(value)}
		/>
	);
}

const SelectTrigger = (_: PartProps) => null;
const SelectValue = (_: PartProps) => null;
const SelectContent = (_: PartProps) => null;
const SelectItem = (_: PartProps & { value: string }) => null;

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };
