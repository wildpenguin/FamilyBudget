import { StyleSheet } from "react-native";
import { Button, Dialog, Portal, Text } from "react-native-paper";
import { spacing, useAppTheme } from "../theme";

type ConfirmDialogProps = {
	visible: boolean;
	title: string;
	message: string;
	confirmLabel?: string;
	onConfirm: () => void;
	onDismiss: () => void;
	isLoading?: boolean;
};

export function ConfirmDialog({
	visible,
	title,
	message,
	confirmLabel = "Delete",
	onConfirm,
	onDismiss,
	isLoading = false,
}: ConfirmDialogProps) {
	const theme = useAppTheme();

	return (
		<Portal>
			<Dialog
				visible={visible}
				// Don't let a stray tap close it while the request is in flight.
				onDismiss={isLoading ? undefined : onDismiss}
				dismissable={!isLoading}
				// Paper's default dialog surface is MD3's lavender `elevation.level3`,
				// which the app theme doesn't override — use the app's white instead.
				style={[
					styles.dialog,
					{
						backgroundColor: theme.colors.background,
						borderColor: theme.colors.outline,
					},
				]}
			>
				<Dialog.Title style={[styles.title, { color: theme.colors.onSurface }]}>
					{title}
				</Dialog.Title>
				<Dialog.Content>
					<Text
						variant="bodyMedium"
						style={{ color: theme.colors.onSurfaceVariant }}
					>
						{message}
					</Text>
				</Dialog.Content>
				<Dialog.Actions style={styles.actions}>
					<Button
						mode="outlined"
						onPress={onDismiss}
						disabled={isLoading}
						textColor={theme.colors.onSurface}
						style={[styles.button, { borderColor: theme.colors.outline }]}
					>
						Cancel
					</Button>
					<Button
						mode="contained"
						onPress={onConfirm}
						loading={isLoading}
						disabled={isLoading}
						buttonColor={theme.colors.error}
						textColor={theme.colors.background}
						style={styles.button}
					>
						{confirmLabel}
					</Button>
				</Dialog.Actions>
			</Dialog>
		</Portal>
	);
}

const styles = StyleSheet.create({
	dialog: {
		borderRadius: 12,
		borderWidth: 1,
	},
	title: {
		fontSize: 18,
		fontWeight: "600",
	},
	actions: {
		gap: spacing.sm,
		paddingHorizontal: spacing.lg,
		paddingBottom: spacing.md,
	},
	button: {
		borderRadius: 8,
	},
});
