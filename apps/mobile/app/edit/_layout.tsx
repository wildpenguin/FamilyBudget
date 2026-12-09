import { router, Stack } from "expo-router";
import { IconButton } from "react-native-paper";

function close(): void {
	if (router.canGoBack()) {
		router.back();
	} else {
		router.replace("/(tabs)/transactions");
	}
}

export default function EditStackLayout() {
	return (
		<Stack
			screenOptions={{
				presentation: "modal",
				headerLeft: () => <IconButton icon="close" onPress={close} />,
			}}
		>
			<Stack.Screen name="[id]" options={{ title: "Edit transaction" }} />
		</Stack>
	);
}
