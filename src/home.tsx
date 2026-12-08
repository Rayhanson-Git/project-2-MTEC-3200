import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Profile } from '../lib/supabase';
import { deskLoans, equipmentAvailability, statusText, type DemoState, type Route } from './demo';
import { artworkSize, HandoffArtwork } from './handoff-artwork';
import { Icon } from './icons';
import { Action, Card, EmptyState, Heading, RecordRow, SectionHeading, TextAction, colors, styles as ui } from './ui';

export function WelcomePanel() {
  const { width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const artWidth = artworkSize(width - insets.left - insets.right, fontScale);

  return (
    <View style={styles.welcome}>
      <View style={styles.welcomeCopy}>
        <View style={styles.brandMark}><Icon name="camera" color={colors.accent} size={25} /></View>
        <Heading title="Handoff" detail="Campus equipment checkout" />
      </View>
      {artWidth > 0 && <HandoffArtwork width={artWidth} />}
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
  const available = equipment.filter(item => equipmentAvailability(item, loans) === 'Available').length;
  const latest = loans.find(loan => loan.status !== 'declined' && loan.status !== 'returned');
  const latestItem = latest && equipment.find(item => item.id === latest.equipmentId);
  const queue = role === 'borrower' ? [] : deskLoans(role, loans);
  const openDesk = () => { if (role !== 'borrower') open({ page: 'desk', role }); };

  return (
    <>
      <Heading title={borrowing ? 'Campus checkout' : role === 'lender' ? 'Your lending desk' : 'Staff handoffs'}
        detail={borrowing ? 'Find gear and follow your requests.' : profile.display_name} />
      <Card>
        <View style={styles.summary}>
          <View style={styles.brandMark}>
            <Icon name={borrowing ? 'equipment' : 'desk'} color={colors.accent} size={25} />
          </View>
          <View style={ui.rowCopy}>
            <Text style={ui.label}>{borrowing ? 'Equipment availability' : 'Your handoff queue'}</Text>
            <Text style={ui.body}>{borrowing
              ? available === 1 ? '1 item ready to request.' : `${available} items ready to request.`
              : queue.length === 1 ? '1 request or handoff to review.' : `${queue.length} requests and handoffs to review.`}</Text>
          </View>
        </View>
        <Action label={borrowing ? 'Browse equipment' : role === 'lender' ? 'Open lending desk' : 'View handoffs'}
          icon="arrow" disabled={busy} run={borrowing ? () => open({ page: 'equipment' }) : openDesk} />
      </Card>
      {borrowing ? (
        <>
          <SectionHeading>Current activity</SectionHeading>
          {latest && latestItem ? (
            <RecordRow title={latestItem.name} detail={latestItem.lender} badge={statusText[latest.status].title}
              tone={latest.status === 'approved' ? 'positive' : 'waiting'} icon="activity" action="View loan"
              run={() => open({ page: 'loan', loanId: latest.id, role })} />
          ) : (
            <EmptyState title="No active requests" detail="Your next request will appear here." />
          )}
        </>
      ) : role === 'lender' && (
        <Action label="Add equipment" secondary icon="plus" disabled={busy} run={() => open({ page: 'listing' })} />
      )}
      <TextAction label="Sign out" disabled={busy} run={signOut} />
    </>
  );
}

const styles = StyleSheet.create({
  welcome: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  welcomeCopy: { flex: 1, minWidth: 0, gap: 12 },
  brandMark: { width: 43, height: 43, borderRadius: 12, backgroundColor: colors.raised, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
});
