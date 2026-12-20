import type { ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Profile } from '../lib/supabase';
import { deskLoans, equipmentAvailability, statusDetail, statusText, type DemoState, type Loan, type Route } from './demo';
import { BrandMark, HandoffMap } from './brand';
import { Icon } from './icons';
import { CatalogCard, FilterChip } from './catalog-ui';
import { ItemThumbnail } from './listing-photo';
import { HandoffMini } from './handoff-line';
import { formatSchedule } from './loan-schedule';
import { statusTone } from './loan-stages';
import { Reveal, stagger, usePressMotion } from './motion';
import { Action, Card, EmptyState, Heading, Kicker, Readout, RecordRow, SectionHeading, StatusTag, styles as ui, useFocusRing } from './ui';
import { color, radius, space, stroke, type } from './tokens';

export function WelcomePanel() {
  return (
    <View style={styles.welcome}>
      <Reveal style={styles.brandRow}>
        <BrandMark size={36} />
        <Kicker>Campus equipment checkout</Kicker>
      </Reveal>
      <Reveal delay={80}>
        <Text accessibilityRole="header" style={styles.wordmark}>Handoff</Text>
        <View style={styles.steps}>
          {['Request', 'Pickup', 'Return'].map((step, index) => (
            <View key={step} style={styles.step}>
              {index > 0 && <View style={styles.stepRule} />}
              <View style={[styles.stepNode, index === 1 && styles.stepNodeLive]} />
              <Text style={ui.kicker}>{step}</Text>
            </View>
          ))}
        </View>
      </Reveal>
      <Reveal delay={160}><HandoffMap /></Reveal>
      <Reveal delay={240}>
        <Text style={ui.bodyInk}>
          Ask for gear before you make the trip, see exactly where to pick it up, and keep every loan visible until it is back with its lender.
        </Text>
      </Reveal>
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
  const active = loans.filter(loan => loan.status !== 'declined' && loan.status !== 'returned');
  const latest = active[0];
  const latestItem = latest && equipment.find(item => item.id === latest.equipmentId);
  const queue = role === 'borrower' ? [] : deskLoans(role, loans);
  const openDesk = () => { if (role !== 'borrower') open({ page: 'desk', role }); };
  const count = (status: Loan['status']) => queue.filter(loan => loan.status === status).length;

  if (!borrowing) {
    return (
      <>
        <Heading kicker={role === 'lender' ? 'Lender' : 'Staff'} title={role === 'lender' ? 'Your lending desk' : 'Staff handoffs'}
          detail={profile.display_name} />
        <Reveal delay={60}>
          <Card style={styles.readouts}>
            <Kicker live={queue.length > 0}>{queue.length === 1 ? '1 loan needs you' : `${queue.length} loans need you`}</Kicker>
            <View style={styles.readoutRow}>
              {role === 'lender' && <Readout value={count('pending')} label="Requests" live />}
              <Readout value={count('approved')} label="Pickups" />
              <Readout value={count('onLoan')} label="Out" />
              <Readout value={count('returnReported')} label="Returns" live />
            </View>
          </Card>
        </Reveal>
        <Action label={role === 'lender' ? 'Open lending desk' : 'View handoffs'} icon="arrow" disabled={busy} run={openDesk} />
        {role === 'lender' && <Action label="Add equipment" secondary icon="plus" disabled={busy} run={() => open({ page: 'listing' })} />}
        {queue.length > 0 && (
          <>
            <SectionHeading index="01">Next up</SectionHeading>
            {queue.slice(0, 2).map((loan, index) => {
              const item = equipment.find(record => record.id === loan.equipmentId);
              if (!item) return null;
              return (
                <Reveal key={loan.id} delay={stagger(index + 2)}>
                  <RecordRow title={item.name} badge={statusText[loan.status].title} tone={statusTone(loan.status)} icon="activity"
                    thumbnail={<ItemThumbnail item={item} size={52} />} meta={<HandoffMini status={loan.status} />}
                    action={loan.status === 'pending' ? 'Review request' : 'Open handoff'}
                    run={() => open(loan.status === 'pending' ? { page: 'review', loanId: loan.id } : { page: 'loan', loanId: loan.id, role })} />
                </Reveal>
              );
            })}
          </>
        )}
      </>
    );
  }

  return (
    <>
      <Heading kicker="Borrower" title="Campus equipment" />
      <SearchLauncher disabled={busy} run={() => open({ page: 'equipment', focusSearch: true })} />
      <Reveal delay={60}>
        <View style={styles.readoutStrip}>
          <Readout value={available.length} label="Available" />
          <Readout value={equipment.length} label="Listed" />
          <Readout value={active.length} label="Active loans" live />
        </View>
      </Reveal>
      <SectionHeading index="01">Your next handoff</SectionHeading>
      {latest && latestItem ? (
        <Reveal delay={120}>
          <NextHandoff loan={latest} name={latestItem.name} lender={latestItem.lender}
            thumbnail={<ItemThumbnail item={latestItem} size={56} />}
            run={() => open({ page: 'loan', loanId: latest.id, role })} />
        </Reveal>
      ) : (
        <EmptyState title="No active requests" detail="Your next request will appear here." />
      )}
      {available.length > 0 && (
        <>
          <SectionHeading index="02">Available now</SectionHeading>
          {available.slice(0, 2).map((item, index) => (
            <Reveal key={item.id} delay={stagger(index + 3)}>
              <CatalogCard item={item} availability="Available" compact list
                open={() => open({ page: 'request', itemId: item.id, fromHome: true })} />
            </Reveal>
          ))}
        </>
      )}
      {departments.length > 0 && (
        <>
          <SectionHeading index="03">Campus lenders</SectionHeading>
          <View style={styles.departments}>
            {departments.map(department => (
              <FilterChip key={department} label={department} icon="building" disabled={busy}
                run={() => open({ page: 'equipment', filters: { department } })} />
            ))}
          </View>
        </>
      )}
    </>
  );
}

/** Looks like the search field and opens the catalog with the keyboard up. */
function SearchLauncher({ run, disabled }: { run: () => void; disabled: boolean }) {
  const { scale, pressIn, pressOut } = usePressMotion(0.985);
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Search campus equipment" accessibilityState={{ disabled }}
      disabled={disabled} onPress={run} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}>
      {({ pressed }) => (
        <Animated.View style={[styles.search, pressed && styles.searchPressed, ring.focused && ui.focusRing, { transform: [{ scale }] }]}>
          <Icon name="search" color={color.ink} size={20} />
          <Text style={styles.searchText} numberOfLines={1}>Search gear, labs or lenders</Text>
          <View style={styles.searchKey}><Icon name="arrow" color={color.ice} size={16} /></View>
        </Animated.View>
      )}
    </Pressable>
  );
}

/** The borrower's live loan as a small pass: the item, where it stands and what happens next. */
function NextHandoff({ loan, name, lender, thumbnail, run }: {
  loan: Loan;
  name: string;
  lender: string;
  thumbnail: ReactNode;
  run: () => void;
}) {
  const { scale, pressIn, pressOut } = usePressMotion(0.985);
  const ring = useFocusRing();
  const approved = loan.status === 'approved';
  const where = loan.pickupLocation;
  const when = loan.pickupAt ? formatSchedule(loan.pickupAt) : undefined;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`View loan, ${name}, ${statusText[loan.status].title}`}
      onPress={run} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}>
      {({ pressed }) => (
        <Animated.View style={[styles.pass, approved && styles.passLive, pressed && styles.passPressed, ring.focused && ui.focusRing,
          { transform: [{ scale }] }]}>
          <View style={styles.passTop}>
            <Kicker live={approved} tint={approved ? color.ink2 : color.ice}>{approved ? 'Ready for pickup' : 'In progress'}</Kicker>
            <StatusTag label={statusText[loan.status].title} tone={statusTone(loan.status)} />
          </View>
          <View style={styles.passItem}>
            {thumbnail}
            <View style={ui.rowCopy}>
              <Text style={ui.section} numberOfLines={2}>{name}</Text>
              <Text style={ui.caption}>{lender}</Text>
            </View>
            <Icon name="forward" color={color.muted} size={18} />
          </View>
          {approved && (where || when) ? (
            <View style={styles.passFacts}>
              {where ? <Fact label="Where" value={where} /> : null}
              {when ? <Fact label="When" value={when} /> : null}
            </View>
          ) : <Text style={ui.caption}>{statusDetail(loan.status, 'borrower')}</Text>}
          <HandoffMini status={loan.status} />
        </Animated.View>
      )}
    </Pressable>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={ui.infoLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  welcome: { gap: space.lg },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  wordmark: { ...type.hero, fontSize: 56, lineHeight: 58, letterSpacing: -1.8, color: color.ink },
  steps: { flexDirection: 'row', alignItems: 'center', marginTop: space.sm, flexWrap: 'wrap' },
  step: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  stepRule: { width: 18, height: 1, backgroundColor: color.rule, marginHorizontal: space.sm },
  stepNode: { width: 7, height: 7, borderRadius: 4, borderWidth: 1, borderColor: color.ice },
  stepNodeLive: { backgroundColor: color.signal, borderColor: color.signal },
  search: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56, paddingLeft: space.lg, paddingRight: space.sm,
    backgroundColor: color.sunken, borderWidth: stroke.hair, borderColor: color.rule, borderRadius: radius.md },
  searchPressed: { backgroundColor: color.night, borderColor: color.ink2 },
  searchText: { ...type.body, color: color.ice, flex: 1 },
  searchKey: { width: 40, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: color.raised },
  readoutStrip: { flexDirection: 'row', borderTopWidth: stroke.hair, borderBottomWidth: stroke.hair, borderColor: color.hairline },
  readouts: { gap: space.xs, paddingBottom: space.sm },
  readoutRow: { flexDirection: 'row', marginHorizontal: -space.md },
  departments: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  pass: { gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: stroke.hair, borderColor: color.hairline, backgroundColor: color.surface },
  passLive: { borderColor: color.ink2, backgroundColor: color.raised },
  passPressed: { borderColor: color.ink },
  passTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, flexWrap: 'wrap' },
  passItem: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  passFacts: { flexDirection: 'row', gap: space.lg, flexWrap: 'wrap', paddingTop: space.md, borderTopWidth: stroke.hair, borderTopColor: color.hairline },
  fact: { gap: 3, flexGrow: 1, flexBasis: 120 },
  factValue: { ...type.bodyStrong, color: color.ink },
});
