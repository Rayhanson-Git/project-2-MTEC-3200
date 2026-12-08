import { useState } from 'react';
import { ScrollView, StatusBar, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Action, Card, Heading, styles } from './src/ui';

const roles = [
  { name: 'Borrower', action: 'Borrow equipment' },
  { name: 'Lender', action: 'Lend equipment' },
  { name: 'Staff', action: 'Staff handoffs' },
] as const;

export default function App() {
  const [role, setRole] = useState<(typeof roles)[number]['name'] | null>(null);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" />
        <ScrollView contentContainerStyle={styles.page}>
          <Heading title="Handoff" detail="Borrow or lend campus equipment." />
          <Card>
            {roles.map(({ name, action }) => (
              <Action
                key={name}
                label={action}
                run={() => setRole(name)}
                secondary={name !== 'Borrower'}
              />
            ))}
            {role ? <Text accessibilityLiveRegion="polite" style={styles.body}>{role} selected.</Text> : null}
          </Card>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
