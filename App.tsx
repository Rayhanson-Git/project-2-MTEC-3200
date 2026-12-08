import { useEffect, useState } from 'react';
import {
  BackHandler, KeyboardAvoidingView, Platform, ScrollView, StatusBar, Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ActivityScreen, EquipmentScreen, RequestScreen } from './src/borrower';
import { backRoute, type Route } from './src/demo';
import { DeskScreen, ListingScreen, ReviewScreen } from './src/lending';
import { LoanDetails } from './src/loan-details';
import { Action, Card, Heading, RoleOption, TextAction, styles } from './src/ui';
import { HandoffArtwork } from './src/handoff-artwork';
import { supabaseConfigured, type SignupAccount } from './lib/supabase';
import { useHandoff } from './src/use-handoff';

const backLabels = {
  home: 'Back to home',
  equipment: 'Back to equipment',
  activity: 'Back to my activity',
  desk: 'Back to desk',
};

function SignIn({ logIn, createAccount, busy }: {
  logIn: (email: string, password: string) => void;
  createAccount: (email: string, password: string, signup: SignupAccount, showSignIn: () => void) => void;
  busy: boolean;
}) {
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [role, setRole] = useState<SignupAccount['role']>('borrower');
  const [lenderName, setLenderName] = useState('');

  function switchMode(next: boolean) {
    setRegistering(next);
    setPassword('');
    setError('');
  }

  function submit() {
    if (busy) return;
    if (!email.trim() || !password) return setError('Enter your email and password.');
    if (registering && password.length < 8) return setError('Use at least 8 characters for your password.');
    if (registering && role === 'lender' && !lenderName.trim()) return setError('Enter your lending name.');
    setError('');
    if (!registering) {
      logIn(email, password);
      return;
    }
    const signup: SignupAccount = role === 'lender' ? { role, name: lenderName.trim() } : { role };
    createAccount(email, password, signup, () => switchMode(false));
  }

  return (
    <>
      <Heading title={registering ? 'Create an account' : 'Handoff'}
        detail={registering ? 'Choose how you’ll use Handoff.' : 'Borrow and lend campus equipment.'} />
      {!registering && <HandoffArtwork />}
      {registering && (
        <View accessibilityRole="radiogroup" accessibilityLabel="Account type" style={styles.roleGroup}>
          <RoleOption label="Borrow equipment" detail="Request gear and track your loans."
            selected={role === 'borrower'} disabled={busy} run={() => { setRole('borrower'); setError(''); }} />
          <RoleOption label="Lend equipment" detail="List gear and manage incoming requests."
            selected={role === 'lender'} disabled={busy} run={() => { setRole('lender'); setError(''); }} />
        </View>
      )}
      <Card>
        {registering && role === 'lender' && (
          <>
            <Text style={styles.label}>Lending name</Text>
            <TextInput accessibilityLabel="Lending name" accessibilityHint="This name appears on your listings."
              autoCapitalize="words" maxLength={80} editable={!busy} style={styles.input}
              placeholder="Campus Photo Lab" value={lenderName} onChangeText={setLenderName} />
          </>
        )}
        <Text style={styles.label}>Email</Text>
        <TextInput accessibilityLabel="Email" autoCapitalize="none" autoCorrect={false}
          keyboardType="email-address" autoComplete="email" editable={!busy} style={styles.input} value={email} onChangeText={setEmail} />
        <Text style={styles.label}>{registering ? 'Password (at least 8 characters)' : 'Password'}</Text>
        <TextInput accessibilityLabel="Password" secureTextEntry autoCapitalize="none"
          autoComplete={registering ? 'new-password' : 'current-password'}
          editable={!busy} style={styles.input} value={password} onChangeText={setPassword} onSubmitEditing={submit} />
        {error ? <Text accessibilityRole="alert" style={[styles.feedback, styles.notice]}>{error}</Text> : null}
        <Action label={registering ? (busy ? 'Creating account…' : 'Create account') : (busy ? 'Signing in…' : 'Sign in')}
          disabled={busy} run={submit} />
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
            <Heading title="Handoff" detail={role === 'borrower' ? 'Find equipment and follow your requests.' : profile.display_name} />
            <HandoffArtwork />
            {role === 'borrower' && (
              <>
                <Action label="Borrow equipment" disabled={busy} run={() => open({ page: 'equipment' })} />
                <Action label="My activity" secondary disabled={busy} run={() => open({ page: 'activity' })} />
              </>
            )}
            {role === 'lender' && <Action label="Open lending desk" disabled={busy} run={() => open({ page: 'desk', role })} />}
            {role === 'staff' && <Action label="Staff handoffs" disabled={busy} run={() => open({ page: 'desk', role })} />}
            <TextAction label="Sign out" disabled={busy} run={() => signOut()} />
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
            {profile && (back || route.page !== 'home') && (
              <View style={styles.toolbar}>
                {back && <TextAction label={backLabels[back.page]} disabled={busy} run={() => open(back)} />}
                <TextAction label={busy ? 'Working…' : 'Refresh records'} disabled={busy} run={refresh} />
              </View>
            )}
            {feedback && (
              <Text accessibilityLiveRegion="polite" accessibilityRole={feedback.error ? 'alert' : undefined}
                style={[styles.feedback, styles.banner, feedback.error && styles.errorBanner]}>{feedback.text}</Text>
            )}
            {renderPage()}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
