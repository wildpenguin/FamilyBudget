import { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
	ActivityIndicator,
	Card,
	Icon,
	IconButton,
	Text,
} from "react-native-paper";
import { useAppTheme } from "../../theme";
import { formatDateOnly } from "../../utils/dates";
import { centsToDollars } from "../../utils/money";
import { ConfirmDialog } from "../ConfirmDialog";
import { useDeleteTransaction, useTransactions } from "./transactions";
import type { Transaction, TransactionFilters } from "./types";

interface Props {
	filters: TransactionFilters;
	onEditTransaction?: (transaction: Transaction) => void;
}

interface RowProps {
	item: Transaction;
	onDelete: (transaction: Transaction) => void;
	onEdit?: (transaction: Transaction) => void;
	deleting: boolean;
}

function TransactionRow({ item, onDelete, onEdit, deleting }: RowProps) {
	const { transactions, categories } = item;
	const isIncome = transactions.type === "income";
	const sign = isIncome ? "+" : "-";
	const theme = useAppTheme();
	const tint = isIncome
		? {
				background: theme.colors.income,
				foreground: theme.colors.tertiary,
			}
		: {
				background: theme.colors.expense,
				foreground: theme.colors.error,
			};

	return (
		<Card style={styles.card} mode="outlined">
			<View style={styles.row}>
				<View style={[styles.iconCircle, { backgroundColor: tint.background }]}>
					<Icon
						source={isIncome ? "arrow-up" : "arrow-down"}
						size={16}
						color={tint.foreground}
					/>
				</View>

				<View style={styles.info}>
					<Text style={styles.description} numberOfLines={1}>
						{transactions.description}
					</Text>
					<Text style={styles.category} numberOfLines={1}>
						{formatDateOnly(transactions.date)} {" / "}
						{categories.name}
					</Text>
				</View>

				<Text
					style={[
						{
							fontSize: 13,
							fontWeight: "400",
							color: tint.foreground,
						},
						isIncome && styles.incomeAmount,
					]}
				>
					{sign}${centsToDollars(transactions.amountCents)}
				</Text>

				<IconButton
					icon="pencil-outline"
					size={18}
					onPress={() => onEdit?.(item)}
				/>
				<IconButton
					icon="trash-can-outline"
					size={18}
					onPress={() => onDelete(item)}
					disabled={deleting}
				/>
			</View>
		</Card>
	);
}

export default function TransactionList({ filters, onEditTransaction }: Props) {
	const { data = [], isLoading, isError } = useTransactions(filters);

	const deleteMutation = useDeleteTransaction();
	const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);

	function confirmDelete(): void {
		if (!pendingDelete) return;
		deleteMutation.mutate(pendingDelete.transactions.id, {
			onSettled: () => setPendingDelete(null),
		});
	}

	if (isLoading) {
		return (
			<View style={styles.centered}>
				<ActivityIndicator />
			</View>
		);
	}

	if (isError) {
		return (
			<View style={styles.centered}>
				<Text style={styles.emptyText}>Couldn't load transactions.</Text>
			</View>
		);
	}

	if (data.length === 0) {
		return (
			<View style={styles.centered}>
				<Text style={styles.emptyText}>
					No transactions match your filters.
				</Text>
			</View>
		);
	}

	return (
		<View style={styles.list}>
			{data.map((item) => (
				<TransactionRow
					key={item.transactions.id}
					item={item}
					onDelete={setPendingDelete}
					onEdit={onEditTransaction}
					deleting={
						deleteMutation.isPending &&
						deleteMutation.variables === item.transactions.id
					}
				/>
			))}

			<ConfirmDialog
				visible={pendingDelete !== null}
				title="Delete transaction?"
				message={
					pendingDelete
						? `Delete "${pendingDelete.transactions.description}" (${
								pendingDelete.transactions.type === "income" ? "+" : "-"
							}$${centsToDollars(pendingDelete.transactions.amountCents)}, ${formatDateOnly(
								pendingDelete.transactions.date,
							)})?`
						: ""
				}
				onConfirm={confirmDelete}
				onDismiss={() => setPendingDelete(null)}
				isLoading={deleteMutation.isPending}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	list: {
		marginTop: 10,
		gap: 4,
	},
	centered: {
		paddingVertical: 24,
		alignItems: "center",
	},
	card: {
		width: "100%",
		backgroundColor: "#fff",
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		padding: 10,
	},
	incomeIcon: {
		backgroundColor: "#E1F5EE",
	},
	expenseIcon: {
		backgroundColor: "#FAECE7",
	},
	info: {
		flex: 1,
		minWidth: 0,
	},
	description: {
		fontSize: 13,
		fontWeight: "500",
	},
	category: {
		fontSize: 11,
		color: "#666",
		marginTop: 2,
	},
	amount: {
		fontSize: 13,
		fontWeight: "500",
		flexShrink: 0,
	},
	incomeAmount: {
		color: "#0F6E56",
	},
	emptyText: {
		textAlign: "center",
		color: "#888",
		fontSize: 13,
	},
	iconCircle: {
		width: 34,
		height: 34,
		borderRadius: 10,
		alignItems: "center",
		justifyContent: "center",
	},
});
