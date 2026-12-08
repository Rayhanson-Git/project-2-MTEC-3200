import { useEffect, useState } from 'react';
import {
  BackHandler, KeyboardAvoidingView, Platform, ScrollView, StatusBar, Text, TextInput,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ActivityScreen, EquipmentScreen, RequestScreen } from './src/borrower';
import { backRoute, type Route } from './src/demo';
import { DeskScreen, ListingScreen, ReviewScreen } from './src/lending';
import { LoanDetails } from './src/loan-details';
import { Action, Card, Heading, TextAction, styles } from './src/ui';
import { supabaseConfigured } from './lib/supabase';
import { useHandoff } from './src/use-handoff';

const backLabels = {
  home: 'Back to home',
  equipment: 'Back to equipment',
  activity: 'Back to my activity',
  desk: 'Back to desk',
};

function SignIn({ logIn, createAccount, busy }: {
  logIn: (email: string, password: string) => void;
  createAccount: (name: string, email: string, password: string, showSignIn: () => void) => void;
  busy: boolean;
}) {
  const [registering, setRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function switchMode(next: boolean) {
    setRegistering(next);
    setPassword('');
    setError('');
  }

  function submit() {
    if (busy) return;
    if (registering && !name.trim()) return setError('Enter your name.');
    if (!email.trim() || !password) return setError('Enter your email and password.');
    if (registering && password.length < 8) return setError('Use at least 8 characters for your password.');
    setError('');
    if (registering) createAccount(name, email, password, () => switchMode(false));
    else logIn(email, password);
  }

  return (
    <>
      <Heading title={registering ? 'Create a borrower account' : 'Handoff'}
        detail={registering ? undefined : 'Sign in to view your equipment requests and handoffs.'} />
      <Card>
        {registering && (
          <>
            <Text style={styles.label}>Name</Text>
            <TextInput accessibilityLabel="Name" autoComplete="name" maxLength={80}
              style={styles.input} value={name} onChangeText={setName} />
          </>
        )}
        <Text style={styles.label}>Email</Text>
        <TextInput accessibilityLabel="Email" autoCapitalize="none" autoCorrect={false}
          keyboardType="email-address" autoComplete="email" style={styles.input} value={email} onChangeText={setEmail} />
        <Text style={styles.label}>{registering ? 'Password (at least 8 characters)' : 'Password'}</Text>
        <TextInput accessibilityLabel="Password" secureTextEntry autoCapitalize="none"
          autoComplete={registering ? 'new-password' : 'current-password'}
          style={styles.input} value={password} onChangeText={setPassword} onSubmitEditing={submit} />
        {error ? <Text accessibilityRole="alert" style={[styles.feedback, styles.notice]}>{error}</Text> : null}
        <Action label={registering ? (busy ? 'Creating account…' : 'Create account') : (busy ? 'Signing in…' : 'Sign in')}
          run={submit} />
        <TextAction label={registering ? 'Back to sign in' : 'Create an account'}
          run={() => { if (!busy) switchMode(!registering); }} />
      </Card>
    </>
  );
}

export default function App() {
  const { state, profile, busy, dispatch, logIn, createAccount, refresh, signOut } = useHandoff();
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
  }, [route, dispatch]);

  function renderPage() {
    if (!supabaseConfigured) return <Heading title="Handoff" detail="Add the Supabase project configuration and restart Expo." />;
    if (!profile) return <SignIn logIn={logIn} createAccount={createAccount} busy={busy} />;
    const role = profile.role;

    switch (route.page) {
      case 'home':
        return (
          <>
            <Heading title="Handoff" detail={`Signed in as ${profile.display_name}.`} />
            <Card>
              {role === 'borrower' && <Action label="Borrow equipment" run={() => open({ page: 'equipment' })} />}
              {role === 'lender' && <Action label="Lend equipment" run={() => open({ page: 'desk', role })} />}
              {role === 'staff' && <Action label="Staff handoffs" run={() => open({ page: 'desk', role })} />}
              <TextAction label="Sign out" run={() => { if (!busy) signOut(); }} />
            </Card>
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
        return <DeskScreen equipment={role === 'lender' ? equipment.filter(item => item.lenderId === profile.id) : equipment}
          loans={loans} role={route.role} open={open} />;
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
            {profile && <TextAction label={busy ? 'Working…' : 'Refresh records'} run={refresh} />}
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
