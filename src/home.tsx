import type { ReactNode } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import type { Profile } from '../lib/supabase';
import { deskLoans, equipmentAvailability, statusDetail, statusText, type DemoState, type Loan, type Route } from './demo';
import { BrandMark, WelcomeArt } from './brand';
import { Icon } from './icons';
import { CatalogCard, FilterChip } from './catalog-ui';
import { ItemThumbnail } from './listing-photo';
import { HandoffProgress } from './handoff-line';
import { formatShort } from './loan-schedule';
import { passHeadline, statusTone } from './loan-stages';
import { Reveal, stagger, usePressMotion } from './motion';
import { makeStyles, useTheme } from './theme';
import { Action, EmptyState, Heading, RecordRow, SectionHeading, Stat, StatusTag, statusIcons, toneColors, useFocusRing, useUi } from './ui';
import { radius, space, stroke, type } from './tokens';

export function WelcomePanel() {
  const s = useStyles();
  const ui = useUi();
  return (
    <View style={s.welcome}>
      <Reveal style={s.brandRow}>
        <BrandMark size={40} />
        <Text style={s.brandName}>Handoff</Text>
      </Reveal>
      <Reveal delay={80}><WelcomeArt /></Reveal>
      <Reveal delay={160} style={s.welcomeCopy}>
        <Text accessibilityRole="header" style={s.welcomeTitle}>Borrow campus gear, the easy way</Text>
        <Text style={ui.body}>
          Ask before you make the trip, see exactly where to pick it up, and know where every loan stands until it is back with its lender.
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
  const s = useStyles();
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
        <Heading eyebrow={role === 'lender' ? `Hi, ${profile.display_name}` : 'Staff'} title={role === 'lender' ? 'Your lending desk' : 'Staff handoffs'}
          detail={queue.length === 0 ? 'Nothing needs you right now.' : queue.length === 1 ? 'One loan needs you today.' : `${queue.length} loans need you today.`} />
        <Reveal delay={60} style={s.stats}>
          <View style={s.statRow}>
            {role === 'lender' && <Stat value={count('pending')} label="Requests" tone="waiting" icon="note" />}
            <Stat value={count('approved')} label="Pickups" tone="positive" icon="calendar" />
          </View>
          <View style={s.statRow}>
            <Stat value={count('onLoan')} label="Out on loan" tone="out" />
            <Stat value={count('returnReported')} label="Returns" tone="waiting" icon="return" />
          </View>
        </Reveal>
        <Action label={role === 'lender' ? 'Open lending desk' : 'View handoffs'} icon="arrow" disabled={busy} run={openDesk} />
        {role === 'lender' && <Action label="Add equipment" secondary icon="plus" disabled={busy} run={() => open({ page: 'listing' })} />}
        {queue.length > 0 && (
          <>
            <SectionHeading>Next up</SectionHeading>
            {queue.slice(0, 2).map((loan, index) => {
              const item = equipment.find(record => record.id === loan.equipmentId);
              if (!item) return null;
              return (
                <Reveal key={loan.id} delay={stagger(index + 2)}>
                  <RecordRow title={item.name} badge={statusText[loan.status].title} tone={statusTone(loan.status)} icon="activity"
                    thumbnail={<ItemThumbnail item={item} size={56} />} meta={<HandoffProgress status={loan.status} />}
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
      <Heading eyebrow="Campus equipment" title="What do you need today?" />
      <SearchLauncher disabled={busy} run={() => open({ page: 'equipment', focusSearch: true })} />
      <Reveal delay={60} style={s.statRow}>
        <Stat value={available.length} label="Ready to borrow" tone="positive" icon="sparkle" />
        <Stat value={active.length} label={active.length === 1 ? 'Active loan' : 'Active loans'} tone="out" />
      </Reveal>
      <SectionHeading>Your next handoff</SectionHeading>
      {latest && latestItem ? (
        <Reveal delay={120}>
          <NextHandoff loan={latest} name={latestItem.name} lender={latestItem.lender}
            thumbnail={<ItemThumbnail item={latestItem} size={60} />}
            run={() => open({ page: 'loan', loanId: latest.id, role })} />
        </Reveal>
      ) : (
        <EmptyState title="Nothing borrowed yet" detail="When you request something, its pickup and progress show up here." />
      )}
      {available.length > 0 && (
        <>
          <SectionHeading count={available.length}>Available now</SectionHeading>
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
          <SectionHeading>Browse by lender</SectionHeading>
          <View style={s.departments}>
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
  const s = useStyles();
  const ui = useUi();
  const { color } = useTheme();
  const { scale, pressIn, pressOut } = usePressMotion(0.98);
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Search campus equipment" accessibilityState={{ disabled }}
      disabled={disabled} onPress={run} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}>
      {({ pressed }) => (
        <Animated.View style={[s.search, pressed && s.searchPressed, ring.focused && ui.focusRing, { transform: [{ scale }] }]}>
          <Icon name="search" color={color.brandInk} size={22} />
          <Text style={s.searchText} numberOfLines={1}>Cameras, mics, laptops…</Text>
          <View style={s.searchKey}><Icon name="arrow" color={color.onBrand} size={18} weight={2.4} /></View>
        </Animated.View>
      )}
    </Pressable>
  );
}

/** The borrower's live loan as a small pass: what is happening, where and when, and how far along it is. */
function NextHandoff({ loan, name, lender, thumbnail, run }: {
  loan: Loan;
  name: string;
  lender: string;
  thumbnail: ReactNode;
  run: () => void;
}) {
  const s = useStyles();
  const ui = useUi();
  const { color } = useTheme();
  const { scale, pressIn, pressOut } = usePressMotion(0.98);
  const ring = useFocusRing();
  const tone = toneColors(color, statusTone(loan.status));
  const approved = loan.status === 'approved';
  const where = loan.pickupLocation;
  const when = loan.pickupAt ? formatShort(loan.pickupAt) : undefined;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`View loan, ${name}, ${statusText[loan.status].title}`}
      onPress={run} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}>
      <Animated.View style={[s.pass, ring.focused && ui.focusRing, { transform: [{ scale }] }]}>
        <View style={[s.passTop, { backgroundColor: tone.surface }]}>
          <View style={[s.passIcon, { backgroundColor: tone.ink }]}>
            <Icon name={statusIcons[loan.status]} color={tone.surface} size={22} />
          </View>
          <View style={ui.rowCopy}>
            <Text style={[s.passHeadline, { color: tone.ink }]}>{passHeadline(loan.status, 'borrower')}</Text>
            {approved && when ? <Text style={[s.passWhen, { color: tone.ink }]}>{when}</Text> : null}
          </View>
          <View style={s.passChevron}><Icon name="forward" color={tone.ink} size={18} /></View>
        </View>
        <View style={s.passBody}>
          <View style={s.passItem}>
            {thumbnail}
            <View style={ui.rowCopy}>
              <Text style={ui.section} numberOfLines={2}>{name}</Text>
              <Text style={ui.caption}>{lender}</Text>
            </View>
          </View>
          {approved && where ? (
            <View style={s.where}>
              <Icon name="pin" color={color.brandInk} size={18} />
              <Text style={s.whereText}>{where}</Text>
            </View>
          ) : <Text style={ui.caption}>{statusDetail(loan.status, 'borrower')}</Text>}
          <View style={s.progressRow}>
            <StatusTag label={statusText[loan.status].title} tone={statusTone(loan.status)} />
            <View style={ui.flex}><HandoffProgress status={loan.status} /></View>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const useStyles = makeStyles((color, { shadow }) => ({
  welcome: { gap: space.lg },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  brandName: { ...type.heading, color: color.ink },
  welcomeCopy: { gap: space.sm },
  welcomeTitle: { ...type.title, color: color.ink },
  search: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 60, paddingLeft: space.lg, paddingRight: 6,
    backgroundColor: color.surface, borderRadius: radius.pill, boxShadow: shadow.card, borderWidth: stroke.bold, borderColor: 'transparent' },
  searchPressed: { backgroundColor: color.sunken },
  searchText: { ...type.body, color: color.muted, flex: 1 },
  searchKey: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: color.brand },
  stats: { gap: space.sm },
  statRow: { flexDirection: 'row', gap: space.sm },
  departments: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  pass: { borderRadius: radius.lg, backgroundColor: color.surface, overflow: 'hidden', boxShadow: shadow.float,
    borderWidth: stroke.bold, borderColor: 'transparent' },
  passTop: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg },
  passIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  passHeadline: { ...type.heading, fontSize: 20, lineHeight: 25 },
  passWhen: { ...type.bodyStrong, fontSize: 15 },
  passChevron: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  passBody: { padding: space.lg, gap: space.md },
  passItem: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  where: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm, paddingHorizontal: space.md,
    borderRadius: radius.md, backgroundColor: color.sunSoft },
  whereText: { ...type.bodyStrong, color: color.ink, flexShrink: 1 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexWrap: 'wrap' },
}));
