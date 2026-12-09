import type { InputTransactionsType } from "@ourbudget/shared";
import { format, parse } from "date-fns";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
	Button,
	HelperText,
	Icon,
	Menu,
	Text,
	TextInput,
	TouchableRipple,
	useTheme,
} from "react-native-paper";
import {
	DatePickerInput,
	en,
	registerTranslation,
} from "react-native-paper-dates";
import { centsToDollars, dollarsToCents } from "../../utils/money";
import { useCategoriesQuery } from "../categories/useCategories";
import type { TransactionType } from "./types";

registerTranslation("en", en);

export type TransactionFormValues = {
	amountCents: number;
	categoryId: number;
	date: string; // YYYY-MM-DD
	description: string;
};

type TransactionFormProps = {
	type: TransactionType;
	onSave: (input: InputTransactionsType) => void;
	isSaving: boolean;
	// When given, the form edits these values instead of starting empty, and
	// keeps them after saving instead of resetting for the next entry.
	initialValues?: TransactionFormValues;
	submitLabel?: string;
};

// The date picker needs a Date; parse as a local calendar date so it
// isn't shifted by the timezone the way `new Date("2026-12-03")` would be.
function toDate(value?: string): Date {
	return value ? parse(value, "yyyy-MM-dd", new Date()) : new Date();
}

export function TransactionForm({
	type,
	onSave,
	isSaving,
	initialValues,
	submitLabel = `Save ${type}`,
}: TransactionFormProps) {
	const theme = useTheme();
	const categoriesQuery = useCategoriesQuery();
	const categories = (categoriesQuery.data ?? []).filter(
		(category) => category.type === type,
	);

	const [amountText, setAmountText] = useState(
		initialValues ? String(centsToDollars(initialValues.amountCents)) : "",
	);
	const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
		initialValues?.categoryId ?? null,
	);
	const [date, setDate] = useState<Date>(toDate(initialValues?.date));
	const [note, setNote] = useState(initialValues?.description ?? "");
	const [menuVisible, setMenuVisible] = useState(false);
	const [touched, setTouched] = useState(false);

	const selectedCategory =
		categories.find((category) => category.id === selectedCategoryId) ?? null;
	const parsedAmount = Number(amountText);
	const isAmountValid =
		amountText.trim().length > 0 &&
		!Number.isNaN(parsedAmount) &&
		parsedAmount > 0;
	const showAmountError = touched && !isAmountValid;
	const showCategoryError = touched && !selectedCategory;

	function handleSave(): void {
		setTouched(true);
		if (!isAmountValid || !selectedCategory) {
			return;
		}

		onSave({
			amountCents: dollarsToCents(parsedAmount),
			categoryId: selectedCategory.id,
			date: format(date, "yyyy-MM-dd"),
			description: note.trim(),
			type,
			status: "actual",
		});

		if (!initialValues) {
			setAmountText("");
			setSelectedCategoryId(null);
			setDate(new Date());
			setNote("");
			setTouched(false);
		}
	}

	return (
		<View style={styles.container}>
			<TextInput
				label="Amount"
				value={amountText}
				onChangeText={setAmountText}
				mode="outlined"
				keyboardType="decimal-pad"
				placeholder="0.00"
				left={<TextInput.Affix text="$" />}
				error={showAmountError}
			/>
			<HelperText type="error" visible={showAmountError}>
				Enter a valid amount
			</HelperText>

			<Menu
				visible={menuVisible}
				onDismiss={() => setMenuVisible(false)}
				anchor={
					<TouchableRipple
						onPress={() => setMenuVisible(true)}
						style={[styles.selector, { borderColor: theme.colors.outline }]}
					>
						<View style={styles.selectorRow}>
							<Text
								style={{ fontSize: 12, color: theme.colors.onSurfaceVariant }}
							>
								Category
							</Text>
							<View style={styles.selectorValueRow}>
								<Text
									style={{
										fontSize: 15,
										color: selectedCategory
											? theme.colors.onSurface
											: theme.colors.onSurfaceVariant,
									}}
								>
									{selectedCategory ? selectedCategory.name : "Select category"}
								</Text>
								<Icon
									source="chevron-down"
									size={18}
									color={theme.colors.onSurfaceVariant}
								/>
							</View>
						</View>
					</TouchableRipple>
				}
			>
				{categories.map((category) => (
					<Menu.Item
						key={category.id}
						title={category.name}
						onPress={() => {
							setSelectedCategoryId(category.id);
							setMenuVisible(false);
						}}
					/>
				))}
				{categories.length === 0 && (
					<Menu.Item title={`No ${type} categories yet`} disabled />
				)}
			</Menu>
			<HelperText type="error" visible={showCategoryError}>
				Select a category
			</HelperText>

			<View style={{ justifyContent: "center", flex: 1, alignItems: "center" }}>
				<DatePickerInput
					locale="en"
					label="When"
					value={date}
					onChange={(d) => d && setDate(d)}
					inputMode="start"
				/>
			</View>

			<TextInput
				label="Note (optional)"
				value={note}
				onChangeText={setNote}
				mode="outlined"
				multiline
				style={styles.noteInput}
			/>

			<Button
				mode="contained"
				onPress={handleSave}
				loading={isSaving}
				disabled={isSaving}
				style={styles.saveButton}
				contentStyle={styles.saveButtonContent}
			>
				{submitLabel}
			</Button>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		gap: 4,
	},
	selector: {
		borderWidth: 1,
		borderRadius: 4,
		paddingHorizontal: 14,
		paddingVertical: 8,
	},
	selectorRow: {
		gap: 2,
	},
	selectorValueRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	noteInput: {
		marginTop: 4,
		marginBottom: 16,
		minHeight: 60,
	},
	saveButton: {
		borderRadius: 8,
	},
	saveButtonContent: {
		paddingVertical: 4,
	},
});
