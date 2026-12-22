"use client";

import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useSiteContent } from "@/components/site-content-provider";
import { formatCurrency } from "@/lib/helper";

interface EmiCalculatorProps {
	price?: number;
}

const EmiCalculator = ({ price = 1000 }: EmiCalculatorProps) => {
	const [loanAmount, setLoanAmount] = useState(price);
	const [downPayment, setDownPayment] = useState(0);
	const [downPaymentPercent, setDownPaymentPercent] = useState(0);
	const [interestRate, setInterestRate] = useState(useSiteContent().loanRate);
	const [loanTenure, setLoanTenure] = useState(5);
	const [results, setResults] = useState<{
		emi: string;
		totalInterest: string;
		totalPayment: string;
		loanPrincipal: string;
		downPayment: string;
	} | null>(null);
	const [error, setError] = useState("");

	const calculateLoan = (
		principal: number,
		down: number,
		rate: number,
		years: number
	) => {
		const loanPrincipal = principal - down;
		if (loanPrincipal <= 0) {
			setResults(null);
			return;
		}

		const monthlyRate = rate / 100 / 12;
		const months = years * 12;

		const emi =
			(loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
			(Math.pow(1 + monthlyRate, months) - 1);

		const totalPayment = emi * months;
		const totalInterest = totalPayment - loanPrincipal;

		setResults({
			emi: emi.toFixed(2),
			totalInterest: totalInterest.toFixed(2),
			totalPayment: totalPayment.toFixed(2),
			loanPrincipal: loanPrincipal.toFixed(2),
			downPayment: down.toFixed(2),
		});
	};

	const handleLoanAmountChange = (value: number) => {
		const newLoanAmount = Math.min(Math.max(value, 10_000), 200_000_000);
		setLoanAmount(newLoanAmount);
		const newDownPayment = (newLoanAmount * downPaymentPercent) / 100;
		setDownPayment(newDownPayment);
		calculateLoan(newLoanAmount, newDownPayment, interestRate, loanTenure);
	};

	const handleDownPaymentChange = (value: number) => {
		const newDownPayment = Math.min(Math.max(value, 0), loanAmount);
		setDownPayment(newDownPayment);
		setDownPaymentPercent((newDownPayment / loanAmount) * 100);
		calculateLoan(loanAmount, newDownPayment, interestRate, loanTenure);
	};

	const handleDownPaymentPercentChange = (percent: number) => {
		const newPercent = Math.min(Math.max(percent, 0), 100);
		setDownPaymentPercent(newPercent);
		const newDownPayment = (loanAmount * newPercent) / 100;
		setDownPayment(newDownPayment);
		calculateLoan(loanAmount, newDownPayment, interestRate, loanTenure);
	};

	const handleInterestRateChange = (value: number) => {
		const newRate = Math.min(Math.max(value, 0.1), 25);
		setInterestRate(newRate);
		calculateLoan(loanAmount, downPayment, newRate, loanTenure);
	};

	const handleLoanTenureChange = (value: number) => {
		const newTenure = Math.min(Math.max(value, 1), 8);
		setLoanTenure(newTenure);
		calculateLoan(loanAmount, downPayment, interestRate, newTenure);
	};

	useEffect(() => {
		calculateLoan(loanAmount, downPayment, interestRate, loanTenure);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleInputChange = (
		setter: (val: number) => void,
		value: string,
		min: number,
		max: number
	) => {
		const numValue = parseFloat(value);
		if (isNaN(numValue)) {
			setError("Please enter a valid number");
			return;
		}
		if (numValue < min || numValue > max) {
			setError(`Value must be between ${min} and ${max}`);
			return;
		}
		setError("");
		setter(numValue);
	};

	return (
		<div className="w-full max-h-[80vh] overflow-y-auto pr-1 space-y-6">
			<div className="space-y-4">
				<div className="bg-muted p-4 rounded-lg space-y-3">
					<h3 className="text-base font-semibold">Vehicle Price</h3>
					<div className="flex items-center gap-3 [&>:first-child]:min-w-0 [&>:first-child]:flex-1">
						<Input
							type="number"
							value={loanAmount}
							onChange={(e) =>
								handleInputChange(
									handleLoanAmountChange,
									e.target.value,
									1000,
									500000
								)
							}
							
						/>
						<span className="text-sm font-medium whitespace-nowrap">
							{formatCurrency(loanAmount)}
						</span>
					</div>
					<Slider
						value={[loanAmount]}
						min={1000}
						max={Math.max(500000, price)}
						step={500}
						onValueChange={(val) => handleLoanAmountChange(val[0])}
					/>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div className="bg-muted p-4 rounded-lg space-y-3">
						<div className="flex justify-between items-center">
							<h3 className="text-sm font-semibold">Down Payment</h3>
							<span className="text-xs text-muted-foreground">
								{downPaymentPercent.toFixed(0)}%
							</span>
						</div>
						<Input
							type="number"
							value={Math.round(downPayment)}
							onChange={(e) =>
								handleInputChange(
									handleDownPaymentChange,
									e.target.value,
									0,
									loanAmount
								)
							}
							
						/>
						<Slider
							value={[downPaymentPercent]}
							min={0}
							max={80}
							step={1}
							onValueChange={(val) => handleDownPaymentPercentChange(val[0])}
						/>
					</div>

					<div className="bg-muted p-4 rounded-lg space-y-3">
						<div className="flex justify-between items-center">
							<h3 className="text-sm font-semibold">Interest Rate (APR)</h3>
							<span className="text-xs text-muted-foreground">{interestRate}%</span>
						</div>
						<Input
							type="number"
							step="0.1"
							value={interestRate}
							onChange={(e) =>
								handleInputChange(
									handleInterestRateChange,
									e.target.value,
									0.1,
									25
								)
							}
							
						/>
						<Slider
							value={[interestRate]}
							min={0.5}
							max={25}
							step={0.1}
							onValueChange={(val) => handleInterestRateChange(val[0])}
						/>
					</div>
				</div>

				<div className="bg-muted p-4 rounded-lg space-y-3">
					<div className="flex justify-between items-center">
						<h3 className="text-sm font-semibold">Loan Term (Years)</h3>
						<span className="text-xs text-muted-foreground">
							{loanTenure} {loanTenure === 1 ? "year" : "years"} (
							{loanTenure * 12} months)
						</span>
					</div>
					<Slider
						value={[loanTenure]}
						min={1}
						max={8}
						step={1}
						onValueChange={(val) => handleLoanTenureChange(val[0])}
					/>
				</div>

				{error && <p className="text-red-500 text-sm">{error}</p>}
			</div>

			{results && (
				<div className="bg-ice/10 border border-blue-100 p-4 rounded-lg space-y-3">
					<div className="text-center pb-3 border-b border-blue-100">
						<p className="text-sm text-muted-foreground">Estimated Monthly Payment</p>
						<p className="text-3xl font-bold text-ice">
							{formatCurrency(parseFloat(results.emi))}
							<span className="text-sm font-normal text-muted-foreground">/mo</span>
						</p>
					</div>

					<div className="grid grid-cols-2 gap-3 text-sm">
						<div>
							<p className="text-muted-foreground">Vehicle Price</p>
							<p className="font-semibold">{formatCurrency(loanAmount)}</p>
						</div>
						<div>
							<p className="text-muted-foreground">Down Payment</p>
							<p className="font-semibold">
								{formatCurrency(parseFloat(results.downPayment))}
							</p>
						</div>
						<div>
							<p className="text-muted-foreground">Loan Principal</p>
							<p className="font-semibold">
								{formatCurrency(parseFloat(results.loanPrincipal))}
							</p>
						</div>
						<div>
							<p className="text-muted-foreground">Total Interest</p>
							<p className="font-semibold">
								{formatCurrency(parseFloat(results.totalInterest))}
							</p>
						</div>
					</div>
				</div>
			)}

			<p className="text-xs text-muted-foreground text-center">
				This is an estimate. Actual rates and payments may vary based on credit
				approval and lender terms.
			</p>
		</div>
	);
};

export default EmiCalculator;
