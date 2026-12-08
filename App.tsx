import { useState } from 'react';
import { ScrollView, StatusBar, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Action, Card, Heading, styles } from './src/ui';

export default function App() {
  const [role, setRole] = useState<string | null>(null);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" />
        <ScrollView contentContainerStyle={styles.page}>
          <Text style={styles.logo}>HANDOFF</Text>
          <Heading title="Campus equipment, on your schedule." detail="Request gear, arrange a pickup, and see when it’s due back." />
          <Card>
            <Text style={styles.section}>Choose a demo role</Text>
            {['Borrower', 'Lender', 'Staff'].map((name) => <Action key={name} label={name} run={() => setRole(name)} secondary={name !== 'Borrower'} />)}
            {role ? <Text accessibilityLiveRegion="polite" style={styles.body}>{role} selected.</Text> : null}
          </Card>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
