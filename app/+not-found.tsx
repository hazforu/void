import { Link, Stack } from 'expo-router';
import { StyleSheet, View, Text } from 'react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Typography } from '@/constants/Theme';

export default function NotFoundScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  return (
    <>
      <Stack.Screen options={{ title: 'Page Not Found' }} />
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.title, { color: theme.text }]}>This page does not exist.</Text>
        <Link href="/" style={styles.link}>
          <Text style={[styles.linkText, { color: theme.primary }]}>Return to Home</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
  },
  link: {
    marginTop: 16,
    paddingVertical: 8,
  },
  linkText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
  },
});
