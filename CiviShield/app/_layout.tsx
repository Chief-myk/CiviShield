import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
// import 'react-native-reanimated';


export default function RootLayout() {
  return (
    <>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(auth)"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(civilian)"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="pages"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(admin)"
          options={{ headerShown: false }}
        />
      </Stack>

      <StatusBar style="auto" />
    </>
  );
}
