import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Animated, BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { ActivityScreen, EquipmentScreen, RequestScreen } from './src/borrower';
import { backRoute, type Route, type Status } from './src/demo';
import { DeskScreen, ReviewScreen } from './src/lending';
import { LoanDetails } from './src/loan-details';
import { ListingScreen } from './src/equipment-listing';
import {
  Action, Banner, Card, Eyebrow, FieldError, Heading, RoleOption, TextAction, useFocusRing, useUi,
} from './src/ui';
import { HomeScreen, WelcomePanel } from './src/home';
import { Navigation } from './src/navigation';
import { LoadingDots, MotionProvider, Reveal, haptic, usePressMotion } from './src/motion';
import { Backdrop } from './src/brand';
import { fontAssets } from './src/fonts';
import { ThemeProvider, makeStyles, useTheme } from './src/theme';
import { radius, space, stroke, type } from './src/tokens';
import { supabaseConfigured, type SignupAccount } from './lib/supabase';
import { useHandoff } from './src/use-handoff';
import { AccountScreen } from './src/account';

const classDemo = __DEV__ && process.env.EXPO_PUBLIC_HANDOFF_CLASS_DEMO === '1';

// In the browser, every control draws its own focus ring (useFocusRing and Field in src/ui.tsx), so the browser's
// default outline would only double it.
if (Platform.OS === 'web' && typeof document !== 'undefined' && !document.getElementById('handoff-focus')) {
  const style = document.createElement('style');
  style.id = 'handoff-focus';
  style.textContent = 'input:focus,textarea:focus,[tabindex]:focus-visible{outline:none}';
  document.head.appendChild(style);
}

const backLabels = {
  home: ['Home', 'Back to home'],
  equipment: ['Equipment', 'Back to equipment'],
  activity: ['My activity', 'Back to my activity'],
  desk: ['Desk', 'Back to desk'],
} as const;

function SignIn({ logIn, createAccount, busy }: {
  logIn: (email: string, password: string) => void;
  createAccount: (email: string, password: string, signup: SignupAccount, showSignIn: () => void) => void;
  busy: boolean;
}) {
  const styles = useUi();
  const chrome = useChrome();
  const { color } = useTheme();
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [role, setRole] = useState<SignupAccount['role']>('borrower');
  const [lenderName, setLenderName] = useState('');
  const [focus, setFocus] = useState<'name' | 'email' | 'password'>();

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

  const input = (name: 'name' | 'email' | 'password', invalid = false) => [styles.input, focus === name && styles.inputFocused,
    invalid && styles.inputError];
  const missing = Boolean(error) && !busy;

  return (
    <>
      {registering
        ? <Reveal><Heading eyebrow="Welcome" title="Create your account" detail="First, how will you use Handoff?" /></Reveal>
        : <WelcomePanel />}
      {registering && (
        <View accessibilityRole="radiogroup" accessibilityLabel="Account type" style={styles.roleGroup}>
          <RoleOption icon="equipment" label="Borrow equipment" detail="Find gear, ask to borrow it and track your loans."
            selected={role === 'borrower'} disabled={busy} run={() => { setRole('borrower'); setError(''); }} />
          <RoleOption icon="desk" label="Lend equipment" detail="List your gear and say yes to requests."
            selected={role === 'lender'} disabled={busy} run={() => { setRole('lender'); setError(''); }} />
        </View>
      )}
      <Card>
        <Text accessibilityRole="header" style={chrome.cardTitle}>{registering ? 'Your details' : 'Sign in'}</Text>
        {registering && role === 'lender' && (
          <Reveal style={styles.field} distance={4}>
            <Text style={styles.fieldLabel}>Lending name</Text>
            <TextInput accessibilityLabel="Lending name" accessibilityHint="This name appears on your listings."
              autoCapitalize="words" maxLength={80} editable={!busy} style={input('name', missing && !lenderName.trim())}
              onFocus={() => setFocus('name')} onBlur={() => setFocus(undefined)} selectionColor={color.brand}
              placeholder="Campus Photo Lab" placeholderTextColor={color.muted} value={lenderName} onChangeText={setLenderName} />
          </Reveal>
        )}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput accessibilityLabel="Email" autoCapitalize="none" autoCorrect={false}
            keyboardType="email-address" autoComplete="email" maxLength={254} editable={!busy} style={input('email', missing && !email.trim())}
            onFocus={() => setFocus('email')} onBlur={() => setFocus(undefined)} selectionColor={color.brand}
            value={email} onChangeText={setEmail} />
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Password</Text>
          <TextInput accessibilityLabel="Password" secureTextEntry autoCapitalize="none"
            autoComplete={registering ? 'new-password' : 'current-password'} selectionColor={color.brand}
            onFocus={() => setFocus('password')} onBlur={() => setFocus(undefined)}
            editable={!busy} style={input('password', missing && (!password || (registering && password.length < 8)))}
            value={password} onChangeText={setPassword} onSubmitEditing={submit} />
          {registering && !error && <Text style={styles.caption}>Use at least 8 characters.</Text>}
        </View>
        {error ? <FieldError text={error} /> : null}
        <Action label={registering ? (busy ? 'Creating account…' : 'Create account') : (busy ? 'Signing in…' : 'Sign in')}
          icon={busy ? undefined : 'arrow'} disabled={busy} run={submit} />
        {registering && <TextAction label="Back to sign in" icon="back" disabled={busy} run={() => switchMode(false)} />}
      </Card>
      {!registering && (
        <View style={chrome.signupRow}>
          <Text style={styles.body}>New to Handoff?</Text>
          <TextAction label="Create an account" icon="plus" disabled={busy} run={() => switchMode(true)} />
        </View>
      )}
    </>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <MotionProvider>
          {/* If the fonts cannot load, the app still opens with the system fonts. */}
          {fontsLoaded || fontError ? <HandoffApp /> : <Loading />}
        </MotionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Loading() {
  const styles = useUi();
  return <View style={styles.safe} />;
}

/** Borrower and lender views of the class demo, as a two-part switch. */
function DemoRoles({ role, switchRole }: { role?: string; switchRole: (role: 'borrower' | 'lender') => void }) {
  const chrome = useChrome();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Demo view" style={chrome.segment}>
      {(['borrower', 'lender'] as const).map(option => (
        <Segment key={option} label={option === 'borrower' ? 'Borrower' : 'Lender'} spoken={option === 'borrower' ? 'Use borrower' : 'Use lender'}
          selected={role === option} run={() => switchRole(option)} />
      ))}
    </View>
  );
}

function Segment({ label, spoken, selected, run }: { label: string; spoken: string; selected: boolean; run: () => void }) {
  const styles = useUi();
  const chrome = useChrome();
  const ring = useFocusRing();
  const { scale, pressIn, pressOut } = usePressMotion(0.94);
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={spoken} accessibilityState={{ checked: selected, disabled: selected }}
      disabled={selected} onPress={() => { haptic.tap(); run(); }} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}
      hitSlop={{ top: 4, bottom: 4 }}>
      <Animated.View style={[chrome.segmentOption, selected && chrome.segmentSelected, ring.focused && styles.focusRing, { transform: [{ scale }] }]}>
        <Text style={[chrome.segmentLabel, selected && chrome.segmentLabelSelected]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

function HandoffApp() {
  const styles = useUi();
  const chrome = useChrome();
  const { color, scheme } = useTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const { state, profile, busy, dispatch, logIn, createAccount, refresh, signOut, search, openItem, loadContact, saveProfile, switchPreviewRole } = useHandoff(classDemo);
  const { route, equipment, loans, feedback } = state;
  const back = backRoute(route);
  const topLevel = route.page === 'home' || route.page === 'equipment' || route.page === 'activity'
    || route.page === 'desk' || route.page === 'account';
  const open = (next: Route) => dispatch({ type: 'navigate', route: next });
  // Each loan's status as last shown, updated after every render, so the loan screen can tell that a loan has just
  // stepped forward (an approval, a collection) and draw the step.
  const shownStatus = useRef(new Map<string, Status>());
  useEffect(() => {
    for (const loan of loans) shownStatus.current.set(loan.id, loan.status);
  }, [loans]);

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
    if (feedback?.error) haptic.warning();
  }, [feedback]);

  function renderPage() {
    if (!classDemo && !supabaseConfigured) return <Heading eyebrow="Setup" title="Handoff" detail="Add the Supabase project configuration and restart Expo." />;
    if (!profile) return <SignIn logIn={logIn} createAccount={createAccount} busy={busy} />;
    const role = profile.role;

    switch (route.page) {
      case 'home':
        return <HomeScreen profile={profile} equipment={equipment} loans={loans} busy={busy} open={open} />;
      case 'account':
        if (classDemo) return <Heading eyebrow="Class demo" title="Demo account" detail="Switch between borrower and lender above to follow a loan from both sides." />;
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
          : <LoanDetails key={`${loan.id}-${loan.status}-${loan.usageNote ?? ''}`} item={item} loan={loan} role={route.role} busy={busy}
            dispatch={dispatch} previousStatus={shownStatus.current.get(loan.id)} />;
        break;
      }
      case 'listing': {
        const item = equipment.find(record => record.id === route.itemId);
        if (!route.itemId || item) return <ListingScreen item={item} lenderName={profile.display_name} busy={busy} dispatch={dispatch} />;
        break;
      }
    }
    return <Heading eyebrow="Not found" title="We couldn’t find that" detail="It may have been removed. Go back and choose another one." />;
  }

  const showRoles = classDemo && (route.page === 'home' || route.page === 'account');
  const showTools = profile && route.page !== 'home' && route.page !== 'account';

  return (
    <SafeAreaView style={styles.safe}>
      <Backdrop />
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}/>
      <KeyboardAvoidingView style={styles.scroll} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scrollRef} key={JSON.stringify(route)} keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag" style={styles.scroll}>
          <Reveal style={styles.page}>
            {classDemo && (
              <View style={chrome.bar}>
                <Eyebrow icon="sparkle" tint={color.ink2}>Class demo with sample records</Eyebrow>
                {showRoles && <DemoRoles role={profile?.role} switchRole={switchPreviewRole} />}
              </View>
            )}
            {showTools && (
              <View style={styles.toolbar}>
                {back && !topLevel
                  ? <TextAction label={backLabels[back.page][0]} spokenLabel={backLabels[back.page][1]} icon="back" disabled={busy} run={() => open(back)} />
                  : <View />}
                {busy ? (
                  <View accessibilityRole="progressbar" accessibilityLabel="Updating records" style={styles.loading}>
                    <LoadingDots tint={color.brand} />
                    <Text style={styles.loadingText}>Updating</Text>
                  </View>
                ) : <TextAction label="Refresh" spokenLabel="Refresh records" icon="refresh" run={refresh} />}
              </View>
            )}
            {feedback && (
              <Reveal key={feedback.text} distance={-6}>
                <Banner text={feedback.text} error={feedback.error} />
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

const useChrome = makeStyles(color => ({
  bar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, minHeight: 32 },
  segment: { flexDirection: 'row', padding: 4, gap: 2, borderRadius: radius.pill, backgroundColor: color.sunken },
  segmentOption: { minHeight: 40, minWidth: 44, paddingHorizontal: space.lg, justifyContent: 'center', borderRadius: radius.pill,
    borderWidth: stroke.bold, borderColor: 'transparent' },
  segmentSelected: { backgroundColor: color.brand },
  segmentLabel: { ...type.small, fontSize: 14, color: color.ink2 },
  segmentLabelSelected: { color: color.onBrand },
  signupRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs, flexWrap: 'wrap' },
  cardTitle: { ...type.heading, color: color.ink },
}));
