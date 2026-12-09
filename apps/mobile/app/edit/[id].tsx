import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, HelperText, Text } from "react-native-paper";
import { TransactionForm } from "../../src/shared/components/transactions/TransactionForm";
import {
	useTransaction,
	useUpdateTransaction,
} from "../../src/shared/components/transactions/transactions";
import { useAppTheme } from "../../src/shared/theme";
import { formatDateOnly } from "../../src/shared/utils/dates";

export default function EditTransactionScreen() {
	const theme = useAppTheme();
	const { id } = useLocalSearchParams<{ id: string }>();
	const transactionId = Number(id);

	const transactionQuery = useTransaction(transactionId);
	const updateMutation = useUpdateTransaction();

	if (transactionQuery.isPending) {
		return (
			<View style={styles.centered}>
				<ActivityIndicator />
			</View>
		);
	}

	if (transactionQuery.isError || !transactionQuery.data) {
		return (
			<View style={styles.centered}>
				<Text style={{ color: theme.colors.onSurfaceVariant }}>
					Couldn't load this transaction.
				</Text>
			</View>
		);
	}

	const { transactions, categories } = transactionQuery.data;

	return (
		<ScrollView
			style={{ backgroundColor: theme.colors.background }}
			contentContainerStyle={styles.content}
			keyboardShouldPersistTaps="handled"
			automaticallyAdjustKeyboardInsets
		>
			<Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
				Editing {transactions.type} from{" "}
				{formatDateOnly(transactions.date, "d LLL yyyy")}
			</Text>

			<TransactionForm
				type={transactions.type}
				initialValues={{
					amountCents: transactions.amountCents,
					categoryId: categories.id,
					date: transactions.date,
					description: transactions.description ?? "",
				}}
				submitLabel="Save changes"
				isSaving={updateMutation.isPending}
				onSave={(input) =>
					updateMutation.mutate(
						{
							id: transactionId,
							// Only the fields this form edits — leaves `type` and
							// `status` (e.g. "projected" from a schedule) untouched.
							updates: {
								amountCents: input.amountCents,
								categoryId: input.categoryId,
								date: input.date,
								description: input.description,
							},
						},
						{ onSuccess: () => router.back() },
					)
				}
			/>

			<HelperText type="error" visible={updateMutation.isError}>
				{updateMutation.error?.message ?? "Couldn't save changes."}
			</HelperText>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	content: {
		paddingHorizontal: 18,
		paddingTop: 16,
		paddingBottom: 32,
	},
	subtitle: {
		fontSize: 13,
		marginBottom: 12,
	},
	centered: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
	},
});
