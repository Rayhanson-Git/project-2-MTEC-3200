import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { Profile } from '../lib/supabase';
import { deskLoans, equipmentAvailability, statusText, type DemoState, type Route } from './demo';
import { HandoffArtwork } from './handoff-artwork';
import { Action, Card, Heading, RecordRow, SectionHeading, TextAction, colors, styles as ui } from './ui';

export function WelcomePanel({ signedIn = false, lender = false }: { signedIn?: boolean; lender?: boolean }) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 300 || fontScale > 1.45;
  const title = !signedIn ? 'Handoff' : lender ? 'Your checkout desk' : 'Gear for your next project';
  const detail = !signedIn ? 'Campus equipment checkout.' : lender ? 'Manage your listings and upcoming handoffs.' : 'Find gear, request it, and see where to pick it up.';
  return (
    <View style={[styles.welcome, stacked && styles.stacked]}>
      <View style={styles.welcomeCopy}>
        <Heading title={title} detail={detail} />
      </View>
      <View style={[styles.welcomeArt, stacked && styles.stackedArt]}>
        <HandoffArtwork />
      </View>
    </View>
  );
}

export function HomeScreen({ profile, equipment, loans, busy, open, signOut }: Pick<DemoState, 'equipment' | 'loans'> & {
  profile: Profile;
  busy: boolean;
  open: (route: Route) => void;
  signOut: () => void;
}) {
  const { role } = profile;
  const borrowing = role === 'borrower';
  const openDesk = () => { if (role !== 'borrower') open({ page: 'desk', role }); };
  const available = equipment.filter(item => equipmentAvailability(item, loans) === 'Available').length;
  const latest = loans.find(loan => loan.status !== 'declined' && loan.status !== 'returned');
  const latestItem = latest && equipment.find(item => item.id === latest.equipmentId);
  const queue = role === 'borrower' ? [] : deskLoans(role, loans);

  return (
    <>
      <WelcomePanel signedIn lender={!borrowing} />
      {borrowing ? (
        <>
          <Action label="Browse equipment" icon="equipment" disabled={busy} run={() => open({ page: 'equipment' })} />
          <Card>
            <SectionHeading>Equipment availability</SectionHeading>
            <Text style={ui.body}>{available === 1 ? '1 item available to request.' : `${available} items available to request.`}</Text>
          </Card>
          {latest && latestItem && (
            <>
              <SectionHeading>Current activity</SectionHeading>
              <RecordRow title={latestItem.name} detail={latestItem.lender} badge={statusText[latest.status].title}
                tone={latest.status === 'approved' ? 'positive' : 'waiting'} icon="activity" action="View loan"
                run={() => open({ page: 'loan', loanId: latest.id, role })} />
            </>
          )}
        </>
      ) : (
        <>
          <Action label={role === 'lender' ? 'Open lending desk' : 'View handoffs'} icon="desk" disabled={busy} run={openDesk} />
          {role === 'lender' && (
            <Action label="Add equipment" secondary icon="plus" disabled={busy} run={() => open({ page: 'listing' })} />
          )}
          <Card>
            <SectionHeading>Desk summary</SectionHeading>
            <Text style={ui.body}>{profile.display_name}</Text>
            <Text style={ui.body}>{queue.length === 1 ? '1 request or handoff in your queue.' : `${queue.length} requests and handoffs in your queue.`}</Text>
          </Card>
        </>
      )}
      <TextAction label="Sign out" disabled={busy} run={signOut} />
    </>
  );
}

const styles = StyleSheet.create({
  welcome: {
    minHeight: 178, flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: 19, padding: 12,
  },
  welcomeCopy: { flex: 1, minWidth: 0, paddingLeft: 2 },
  welcomeArt: { width: '44%', maxWidth: 200 },
  stacked: { flexDirection: 'column', alignItems: 'stretch' },
  stackedArt: { width: '100%', alignSelf: 'center' },
});
