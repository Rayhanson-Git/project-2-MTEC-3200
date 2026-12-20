import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator, BackHandler, KeyboardAvoidingView, Platform, ScrollView, StatusBar, Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ActivityScreen, EquipmentScreen, RequestScreen } from './src/borrower';
import { backRoute, type Route } from './src/demo';
import { DeskScreen, ReviewScreen } from './src/lending';
import { LoanDetails } from './src/loan-details';
import { ListingScreen } from './src/equipment-listing';
import { Action, Card, Heading, RoleOption, TextAction, colors, styles } from './src/ui';
import { HomeScreen, WelcomePanel } from './src/home';
import { Navigation } from './src/navigation';
import { MotionProvider, Reveal } from './src/motion';
import { supabaseConfigured, type SignupAccount } from './lib/supabase';
import { useHandoff } from './src/use-handoff';
import { AccountScreen } from './src/account';

const classDemo = __DEV__ && process.env.EXPO_PUBLIC_HANDOFF_CLASS_DEMO === '1';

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
      {registering
        ? <Reveal><Heading title="Create an account" detail="Choose how you’ll use Handoff." /></Reveal>
        : <WelcomePanel />}
      {!registering && <Action label="Create an account" secondary icon="plus" disabled={busy} run={() => switchMode(true)} />}
      {registering && (
        <View accessibilityRole="radiogroup" accessibilityLabel="Account type" style={styles.roleGroup}>
          <RoleOption icon="equipment" label="Borrow equipment" detail="Request gear and track your loans."
            selected={role === 'borrower'} disabled={busy} run={() => { setRole('borrower'); setError(''); }} />
          <RoleOption icon="desk" label="Lend equipment" detail="List gear and manage incoming requests."
            selected={role === 'lender'} disabled={busy} run={() => { setRole('lender'); setError(''); }} />
        </View>
      )}
      <Card>
        {!registering && <Text accessibilityRole="header" style={styles.section}>Sign in</Text>}
        {registering && role === 'lender' && (
          <Reveal style={styles.field} distance={4}>
            <Text style={styles.label}>Lending name</Text>
            <TextInput accessibilityLabel="Lending name" accessibilityHint="This name appears on your listings."
              autoCapitalize="words" maxLength={80} editable={!busy} style={styles.input}
              placeholder="Campus Photo Lab" placeholderTextColor={colors.muted} value={lenderName} onChangeText={setLenderName} />
          </Reveal>
        )}
        <Text style={styles.label}>Email</Text>
        <TextInput accessibilityLabel="Email" autoCapitalize="none" autoCorrect={false}
          keyboardType="email-address" autoComplete="email" maxLength={254} editable={!busy} style={styles.input} value={email} onChangeText={setEmail} />
        <Text style={styles.label}>Password</Text>
        {registering && <Text style={styles.caption}>Use at least 8 characters.</Text>}
        <TextInput accessibilityLabel="Password" secureTextEntry autoCapitalize="none"
          autoComplete={registering ? 'new-password' : 'current-password'}
          editable={!busy} style={styles.input} value={password} onChangeText={setPassword} onSubmitEditing={submit} />
        {error ? <Text accessibilityRole="alert" style={[styles.feedback, styles.notice]}>{error}</Text> : null}
        <Action label={registering ? (busy ? 'Creating account…' : 'Create account') : (busy ? 'Signing in…' : 'Sign in')}
          disabled={busy} run={submit} />
        {registering && <TextAction label="Back to sign in" disabled={busy} run={() => switchMode(false)} />}
      </Card>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MotionProvider>
        <HandoffApp />
      </MotionProvider>
    </SafeAreaProvider>
  );
}

function HandoffApp() {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const { state, profile, busy, dispatch, logIn, createAccount, refresh, signOut, search, openItem, loadContact, saveProfile, switchPreviewRole } = useHandoff(classDemo);
  const { route, equipment, loans, feedback } = state;
  const back = backRoute(route);
  const topLevel = route.page === 'home' || route.page === 'equipment' || route.page === 'activity'
    || route.page === 'desk' || route.page === 'account';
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

  useEffect(() => {
    if (feedback) scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [feedback]);

  function renderPage() {
    if (!classDemo && !supabaseConfigured) return <Heading title="Handoff" detail="Add the Supabase project configuration and restart Expo." />;
    if (!profile) return <SignIn logIn={logIn} createAccount={createAccount} busy={busy} />;
    const role = profile.role;

    switch (route.page) {
      case 'home':
        return <HomeScreen profile={profile} equipment={equipment} loans={loans} busy={busy} open={open} />;
      case 'account':
        if (classDemo) return <Heading title="Demo account" detail="Choose a role from Home to continue the walkthrough." />;
        return <AccountScreen profile={profile} busy={busy} loadContact={loadContact} save={saveProfile}
          signOut={() => signOut()} />;
      case 'equipment':
        return <EquipmentScreen equipment={equipment} loans={loans} initialFilters={route.filters} focusSearch={route.focusSearch} search={search} openItem={openItem} />;
      case 'request': {
        const item = equipment.find(record => record.id === route.itemId);
        if (item) return <RequestScreen item={item} loans={loans} busy={busy} dispatch={dispatch} />;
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
          ? <ReviewScreen item={item} loan={loan} dispatch={dispatch} busy={busy} />
          // A fresh form after every saved step, so a note written for one action is not sent again with the next.
          : <LoanDetails key={`${loan.id}-${loan.status}-${loan.usageNote ?? ''}`} item={item} loan={loan} role={route.role} busy={busy} dispatch={dispatch} />;
        break;
      }
      case 'listing': {
        const item = equipment.find(record => record.id === route.itemId);
        if (!route.itemId || item) return <ListingScreen item={item} lenderName={profile.display_name} busy={busy} dispatch={dispatch} />;
        break;
      }
    }
    return <Heading title="Record unavailable" detail="Go back and choose another record." />;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scrollRef} key={JSON.stringify(route)} keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag" style={styles.scroll}>
          <Reveal style={styles.page}>
            {classDemo && <Text style={styles.caption}>Class demo · Sample records on this phone</Text>}
            {classDemo && (route.page === 'home' || route.page === 'account') && (
              <View style={styles.toolbar}>
                <TextAction label="Use borrower" disabled={profile?.role === 'borrower'} run={() => switchPreviewRole('borrower')} />
                <TextAction label="Use lender" disabled={profile?.role === 'lender'} run={() => switchPreviewRole('lender')} />
              </View>
            )}
            {profile && route.page !== 'home' && route.page !== 'account' && (
              <View style={styles.toolbar}>
                {back && !topLevel && <TextAction label={backLabels[back.page]} disabled={busy} run={() => open(back)} />}
                {busy ? (
                  <View accessibilityRole="progressbar" accessibilityLabel="Updating records" style={styles.loading}>
                    <ActivityIndicator color={colors.accent} />
                    <Text style={styles.caption}>Updating records</Text>
                  </View>
                ) : <TextAction label="Refresh records" run={refresh} />}
              </View>
            )}
            {feedback && (
              <Reveal key={feedback.text} distance={4}>
                <Text accessibilityLiveRegion="polite" accessibilityRole={feedback.error ? 'alert' : 'status'}
                  style={[styles.feedback, styles.banner, feedback.error && styles.errorBanner]}>{feedback.text}</Text>
              </Reveal>
            )}
            {renderPage()}
          </Reveal>
        </ScrollView>
        {profile && topLevel && <Navigation role={profile.role} page={route.page} disabled={busy} open={open} />}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
