import { z } from "zod";

export const TransactionsInput = z.object({
	categoryId: z.coerce.number(),
	scheduleId: z.coerce.number().optional(),
	amountCents: z.number().int().positive(),
	type: z.enum(["income", "expense"]),
	description: z.string().max(255),
	status: z.enum(["actual", "projected", "skipped"]).optional(),
	// A DATE column is a calendar date: keep it a YYYY-MM-DD string end to end
	// so no Date object exists to be shifted by a timezone.
	date: z.iso.date().optional(),
});

export type InputTransactionsType = z.infer<typeof TransactionsInput>;

export const UpdateTransactionInput = TransactionsInput.pick({
	categoryId: true,
	amountCents: true,
	type: true,
	description: true,
	status: true,
	date: true,
})
	.partial()
	.refine(
		(data) => Object.keys(data).length > 0,
		"At least one field must be provided",
	);

export type UpdateTransactionType = z.infer<typeof UpdateTransactionInput>;

export type GetTransactionType = {
	transactions: {
		id: number;
		familyId: number;
		categoryId: number;
		scheduleId?: number;
		createdByUserId: number;
		amountCents: number;
		type: "expense" | "income";
		date: string;
		description?: string;
		status: string;
	};
	categories: {
		id: number;
		familyId: number;
		name: string;
		type: "income" | "expense";
	};
};
