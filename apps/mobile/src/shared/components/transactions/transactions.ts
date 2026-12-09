import type { UpdateTransactionType } from "@ourbudget/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { EXPENSES_KEY, INCOME_KEY } from "../../constants";
import { apiFetch } from "../../utils/apiConfig";
import type { Transaction, TransactionFilters } from "./types";

// Serializes filters as `filter[key]=value`, the shape the backend expects.
export function toFilterParams(filters: TransactionFilters): URLSearchParams {
	return new URLSearchParams(
		Object.entries(filters)
			.filter(([, v]) => v !== undefined && v !== "")
			.map(([k, v]) => [
				`filter[${k}]`,
				v instanceof Date ? format(v, "yyyy-MM-dd") : v,
			]),
	);
}

async function fetchTransactions(
	filters: TransactionFilters,
): Promise<Transaction[]> {
	const params = toFilterParams(filters);
	const response = await apiFetch(`/transactions?${params}`, {
		method: "GET",
	});
	return response.data;
}

async function fetchTransactionById(id: number): Promise<Transaction> {
	const response = await apiFetch(`/transactions/${id}`, { method: "GET" });
	return response.data;
}

async function updateTransactionById({
	id,
	updates,
}: {
	id: number;
	updates: UpdateTransactionType;
}): Promise<void> {
	await apiFetch(`/transactions/${id}`, {
		method: "PUT",
		body: JSON.stringify(updates),
	});
}

async function deleteTransactionById(id: number): Promise<{ id: number }> {
	const result = await apiFetch(`/transactions/${id}`, { method: "DELETE" });

	return result;
}

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------

export const transactionsKeys = {
	// Root key — invalidating this refetches every filtered variant below.
	root: ["transactions"] as const,
	list: (filters: TransactionFilters) =>
		["transactions", "list", filters] as const,
	detail: (id: number) => ["transactions", "detail", id] as const,
	summary: (filters: TransactionFilters) =>
		["transactions", "summary", filters] as const,
};

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

export function useTransactions(filters: TransactionFilters) {
	return useQuery({
		queryKey: transactionsKeys.list(filters),
		queryFn: () => fetchTransactions(filters),
	});
}

export function useTransaction(id: number) {
	return useQuery({
		queryKey: transactionsKeys.detail(id),
		queryFn: () => fetchTransactionById(id),
		enabled: Number.isInteger(id) && id > 0,
	});
}

export function useUpdateTransaction() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: updateTransactionById,
		onSuccess: () => {
			// An edit can change any list or total this transaction appears in.
			queryClient.invalidateQueries({ queryKey: transactionsKeys.root });
			queryClient.invalidateQueries({ queryKey: EXPENSES_KEY });
			queryClient.invalidateQueries({ queryKey: INCOME_KEY });
			queryClient.invalidateQueries({ queryKey: ["dashboard"] });
		},
	});
}

export function useDeleteTransaction() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: deleteTransactionById,
		onSuccess: () => {
			// Matches every ["transactions", "list", ...] query regardless of filters
			queryClient.invalidateQueries({ queryKey: transactionsKeys.root });
		},
	});
}
