import { useEffect, useReducer } from 'react';
import {
  BackHandler, KeyboardAvoidingView, Platform, ScrollView, StatusBar, Text,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ActivityScreen, EquipmentScreen, RequestScreen } from './src/borrower';
import { backRoute, demoReducer, initialDemo, type Route } from './src/demo';
import { DeskScreen, ListingScreen, ReviewScreen } from './src/lending';
import { LoanDetails } from './src/loan-details';
import { Action, Card, Heading, TextAction, styles } from './src/ui';

const backLabels = {
  home: 'Back to home',
  equipment: 'Back to equipment',
  activity: 'Back to my activity',
  desk: 'Back to desk',
};

export default function App() {
  const [state, dispatch] = useReducer(demoReducer, initialDemo);
  const { route, equipment, loans, feedback } = state;
  const back = backRoute(route);
  const open = (next: Route) => dispatch({ type: 'navigate', route: next });

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const previous = backRoute(route);
      if (!previous) return false;
      dispatch({ type: 'navigate', route: previous });
      return true;
    });
    return () => subscription.remove();
  }, [route]);

  function renderPage() {
    switch (route.page) {
      case 'home':
        return (
          <>
            <Heading title="Handoff" detail="Borrow or lend campus equipment." />
            <Card>
              <Action label="Borrow equipment" run={() => open({ page: 'equipment' })} />
              <TextAction label="Lend equipment" run={() => open({ page: 'desk', role: 'lender' })} />
              <TextAction label="Staff handoffs" run={() => open({ page: 'desk', role: 'staff' })} />
            </Card>
            <Text style={styles.body}>Demo with sample equipment</Text>
          </>
        );
      case 'equipment':
        return <EquipmentScreen equipment={equipment} loans={loans} open={open} />;
      case 'request': {
        const item = equipment.find(record => record.id === route.itemId);
        if (item) return <RequestScreen item={item} loans={loans} dispatch={dispatch} />;
        break;
      }
      case 'activity':
        return <ActivityScreen equipment={equipment} loans={loans} open={open} />;
      case 'desk':
        return <DeskScreen equipment={equipment} loans={loans} role={route.role} open={open} />;
      case 'review':
      case 'loan': {
        const loan = loans.find(record => record.id === route.loanId);
        const item = equipment.find(record => record.id === loan?.equipmentId);
        if (loan && item) return route.page === 'review'
          ? <ReviewScreen item={item} loan={loan} dispatch={dispatch} />
          : <LoanDetails item={item} loan={loan} role={route.role} dispatch={dispatch} />;
        break;
      }
      case 'listing': {
        const item = equipment.find(record => record.id === route.itemId);
        if (!route.itemId || item) return <ListingScreen item={item} dispatch={dispatch} />;
        break;
      }
    }
    return <Heading title="Record unavailable" detail="Go back and choose another record." />;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView key={JSON.stringify(route)} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
            {back && <TextAction label={backLabels[back.page]} run={() => open(back)} />}
            {feedback && (
              <Text accessibilityLiveRegion="polite" accessibilityRole={feedback.error ? 'alert' : undefined}
                style={[styles.feedback, feedback.error && styles.notice]}>{feedback.text}</Text>
            )}
            {renderPage()}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
