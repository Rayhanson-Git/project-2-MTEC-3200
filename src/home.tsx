import { StyleSheet, Text, View } from 'react-native';
import type { Profile } from '../lib/supabase';
import { deskLoans, equipmentAvailability, statusText, type DemoState, type Route } from './demo';
import { HandoffArtwork } from './handoff-artwork';
import { Icon } from './icons';
import { CatalogCard, FilterChip } from './catalog-ui';
import { Action, Card, EmptyState, Heading, RecordRow, SectionHeading, colors, styles as ui } from './ui';

export function WelcomePanel() {
  return (
    <View style={styles.welcome}>
      <View style={styles.welcomeCopy}>
        <View style={styles.brandMark}><Icon name="camera" color={colors.accent} size={25} /></View>
        <Heading title="Handoff" detail="Campus equipment checkout" />
      </View>
      <HandoffArtwork />
    </View>
  );
}

export function HomeScreen({ profile, equipment, loans, busy, open }: Pick<DemoState, 'equipment' | 'loans'> & {
  profile: Profile;
  busy: boolean;
  open: (route: Route) => void;
}) {
  const { role } = profile;
  const borrowing = role === 'borrower';
  const available = equipment.filter(item => equipmentAvailability(item, loans) === 'Available');
  const departments = [...new Set(equipment.flatMap(item => item.department ? [item.department] : []))]
    .sort((first, second) => first.localeCompare(second)).slice(0, 4);
  const latest = loans.find(loan => loan.status !== 'declined' && loan.status !== 'returned');
  const latestItem = latest && equipment.find(item => item.id === latest.equipmentId);
  const queue = role === 'borrower' ? [] : deskLoans(role, loans);
  const openDesk = () => { if (role !== 'borrower') open({ page: 'desk', role }); };

  return (
    <>
      <Heading title={borrowing ? 'Campus equipment' : role === 'lender' ? 'Your lending desk' : 'Staff handoffs'}
        detail={borrowing ? undefined : profile.display_name} />
      {borrowing ? (
        <>
          <View style={styles.shelf}>
            <Action label="Search campus equipment" icon="search" disabled={busy}
              run={() => open({ page: 'equipment', focusSearch: true })} />
            <Text style={ui.caption}>{available.length === 1 ? '1 item available to borrow' : `${available.length} items available to borrow`}</Text>
          </View>
          {available.length > 0 && (
            <>
              <SectionHeading>Available to borrow</SectionHeading>
              {available.slice(0, 2).map(item => (
                <CatalogCard key={item.id} item={item} availability="Available" compact list
                  open={() => open({ page: 'request', itemId: item.id, fromHome: true })} />
              ))}
            </>
          )}
          {departments.length > 0 && (
            <>
              <SectionHeading>Campus lenders</SectionHeading>
              <View style={styles.departments}>
                {departments.map(department => (
                  <FilterChip key={department} label={department} icon="building" disabled={busy}
                    run={() => open({ page: 'equipment', filters: { department } })} />
                ))}
              </View>
            </>
          )}
          <SectionHeading>Current activity</SectionHeading>
          {latest && latestItem ? (
            <RecordRow title={latestItem.name} detail={latestItem.lender} badge={statusText[latest.status].title}
              tone={latest.status === 'approved' ? 'positive' : 'waiting'} icon="activity" action="View loan"
              run={() => open({ page: 'loan', loanId: latest.id, role })} />
          ) : (
            <EmptyState title="No active requests" detail="Your next request will appear here." />
          )}
        </>
      ) : (
        <>
          <Card>
            <View style={styles.summary}>
              <View style={styles.brandMark}><Icon name="desk" color={colors.accent} size={25} /></View>
              <View style={ui.rowCopy}>
                <Text style={ui.label}>Your handoff queue</Text>
                <Text style={ui.body}>{queue.length === 1 ? '1 request or handoff to review.' : `${queue.length} requests and handoffs to review.`}</Text>
              </View>
            </View>
            <Action label={role === 'lender' ? 'Open lending desk' : 'View handoffs'} icon="arrow" disabled={busy} run={openDesk} />
          </Card>
          {role === 'lender' && <Action label="Add equipment" secondary icon="plus" disabled={busy} run={() => open({ page: 'listing' })} />}
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  welcome: { gap: 10 },
  welcomeCopy: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 11 },
  brandMark: { width: 43, height: 43, borderRadius: 12, backgroundColor: colors.raised, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  shelf: { gap: 9 },
  departments: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
});
