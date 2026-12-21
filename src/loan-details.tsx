import { formatSchedule, formatShort } from './loan-schedule';
import { useEffect, useRef, useState, type Dispatch } from 'react';
import { Animated, Text, View, type LayoutChangeEvent } from 'react-native';
import { allowedLoanActions, statusDetail, type DemoEvent, type Equipment, type Loan, type Role } from './demo';
import { ItemThumbnail } from './listing-photo';
import { HandoffTrack } from './handoff-line';
import { Icon } from './icons';
import { celebrates, custody, passCode, passHeadline, recipientLabel, statusTone, type Custody } from './loan-stages';
import { Celebration, Reveal, easeInOut, nativeDriver, useReducedMotion } from './motion';
import { makeStyles, useTheme } from './theme';
import { Action, Card, Eyebrow, Field, InfoRow, SectionHeading, statusIcons, toneColors, useUi } from './ui';
import { motion, radius, space, type } from './tokens';

// Where the item sits between the two people: with the lender, waiting to be checked in, or with the borrower.
const place: Record<Custody, number> = { lender: 0, checkIn: 0.5, borrower: 1 };
const custodyText: Record<Custody, string> = {
  lender: 'The item is with the lender.',
  borrower: 'The item is with the borrower.',
  checkIn: 'The return is reported and waiting for the desk to check it in.',
};

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0] ?? '').join('').toLocaleUpperCase();

/** Lender on the left, borrower on the right, and the item travelling between them to whoever holds it now. */
function CustodyLine({ lender, recipient, holder, from }: {
  lender: string;
  recipient: string;
  holder: Custody;
  from?: Custody;
}) {
  const s = usePassStyles();
  const { color } = useTheme();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const side = useRef(new Animated.Value(place[from && !reduced ? from : holder])).current;
  useEffect(() => {
    const target = place[holder];
    if (reduced) { side.setValue(target); return; }
    const animation = Animated.timing(side, { toValue: target, duration: motion.long, delay: motion.short, easing: easeInOut, useNativeDriver: nativeDriver });
    animation.start();
    return () => animation.stop();
  }, [holder, reduced, side]);
  const PARCEL = 34;
  return (
    <View accessible accessibilityLabel={`From ${lender} to ${recipient}. ${custodyText[holder]}`} style={s.custody}>
      <View style={s.party}>
        <View style={[s.avatar, { backgroundColor: color.outSurface }]}><Text style={[s.avatarText, { color: color.outInk }]}>{initials(lender)}</Text></View>
        <Text style={s.partyName} numberOfLines={2}>{lender}</Text>
      </View>
      <View style={s.wire} onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
        <View style={s.wireLine} />
        {holder === 'checkIn' && <Text style={s.checkIn}>Checking in</Text>}
        {width > 0 && (
          <Animated.View style={[s.parcel, { width: PARCEL, height: PARCEL,
            transform: [{ translateX: side.interpolate({ inputRange: [0, 1], outputRange: [0, width - PARCEL] }) }] }]}>
            <Icon name="box" color={color.onSun} size={18} weight={2.2} />
          </Animated.View>
        )}
      </View>
      <View style={[s.party, s.partyEnd]}>
        <View style={[s.avatar, { backgroundColor: color.tint }]}>
          {recipient === 'You' ? <Icon name="account" color={color.brandInk} size={20} /> : <Text style={[s.avatarText, { color: color.brandInk }]}>{initials(recipient)}</Text>}
        </View>
        <Text style={[s.partyName, s.partyNameEnd]} numberOfLines={2}>{recipient}</Text>
      </View>
    </View>
  );
}

export function LoanDetails({ item, loan, role, busy, dispatch, previousStatus }: {
  item: Equipment;
  loan: Loan;
  role: Role;
  busy: boolean;
  dispatch: Dispatch<DemoEvent>;
  /** The status this loan had in the records shown before this screen opened, so a step forward can animate. */
  previousStatus?: Loan['status'];
}) {
  const s = usePassStyles();
  const ui = useUi();
  const { color } = useTheme();
  const [note, setNote] = useState('');
  // Read once: later renders of the same step must not restart the animation.
  const previous = useRef(previousStatus).current;
  const party = useRef(celebrates(previous, loan.status)).current;
  const actions = allowedLoanActions(role, loan.status);
  const declined = loan.status === 'declined';
  const tone = toneColors(color, statusTone(loan.status));
  // Pickup details matter until the item is collected; after that they are history.
  const pickupAhead = loan.status === 'approved';
  const facts = !declined && (loan.pickupLocation || loan.pickupAt || loan.expectedReturn || loan.decisionNote);
  const when = pickupAhead && loan.pickupAt ? formatShort(loan.pickupAt) : undefined;
  return (
    <>
      <Reveal distance={16}>
        <View style={s.card}>
          <View style={[s.hero, { backgroundColor: tone.surface }]}>
            <View style={s.heroTop}>
              <Eyebrow icon="note" tint={tone.ink}>Handoff pass</Eyebrow>
              <View accessible accessibilityLabel={`Pass code ${passCode(loan.id).split('').join(' ')}`} style={s.code}>
                <Text style={[s.codeText, { color: tone.ink }]}>Pass {passCode(loan.id)}</Text>
              </View>
            </View>
            <View style={s.heroMain}>
              <View style={[s.heroIcon, { backgroundColor: tone.ink }]}>
                {party && <Celebration colors={[color.brand, color.sun, color.goInk, color.outInk, color.declinedInk]} />}
                <Icon name={statusIcons[loan.status]} color={tone.surface} size={28} weight={2.2} />
              </View>
              <View style={ui.rowCopy}>
                <Text accessibilityRole="header" style={[s.headline, { color: tone.ink }]}>{passHeadline(loan.status, role)}</Text>
                {when ? (
                  <Text style={[s.heroWhen, { color: tone.ink }]}>{when}{loan.pickupLocation ? `\n${loan.pickupLocation}` : ''}</Text>
                ) : <Text style={s.heroDetail}>{statusDetail(loan.status, role)}</Text>}
              </View>
            </View>
          </View>
          <View style={s.body}>
            <View style={s.itemRow}>
              <ItemThumbnail item={item} size={56} />
              <View style={ui.rowCopy}>
                <Text style={s.title}>{item.name}</Text>
                <Text style={ui.caption}>{item.lender}</Text>
              </View>
            </View>
            {!declined && <CustodyLine lender={item.lender} recipient={recipientLabel(role)} holder={custody(loan.status)}
              from={previous ? custody(previous) : undefined} />}
            {declined && loan.decisionNote ? <InfoRow icon="note" label="Lender’s note" value={loan.decisionNote} /> : null}
            {declined && loan.expectedReturn
              ? <InfoRow icon="return" label="Proposed return" value={formatSchedule(loan.expectedReturn)} /> : null}
          </View>
        </View>
      </Reveal>
      {facts ? (
        <Reveal delay={80}>
          <Card tone={pickupAhead ? 'sunny' : 'plain'}>
            <SectionHeading>{!pickupAhead ? 'Pickup and return' : role === 'borrower' ? 'Your pickup' : 'Pickup appointment'}</SectionHeading>
            {loan.pickupLocation ? <InfoRow icon="pin" label="Where" value={loan.pickupLocation} emphasis={pickupAhead}
              tint={pickupAhead ? color.surface : undefined} /> : null}
            {loan.pickupAt ? <InfoRow icon="clock" label="When" value={formatSchedule(loan.pickupAt)} emphasis={pickupAhead}
              tint={pickupAhead ? color.surface : undefined} /> : null}
            {loan.decisionNote ? <InfoRow icon="note" label="Directions" value={loan.decisionNote}
              tint={pickupAhead ? color.surface : undefined} /> : null}
            {loan.expectedReturn ? <InfoRow icon="return" label="Proposed return" value={formatSchedule(loan.expectedReturn)}
              tint={pickupAhead ? color.surface : undefined} /> : null}
          </Card>
        </Reveal>
      ) : null}
      {actions.length > 0 && (
        <Reveal delay={120}>
          <Card>
            <SectionHeading>What’s next</SectionHeading>
            {/* Locked while saving: the form starts fresh once the step is saved, so nothing typed meanwhile is lost. */}
            {role === 'borrower' && <Field label="Update or return note (optional)" value={note} change={setNote} multiline disabled={busy} />}
            {[...actions].reverse().map(({ action, label }) => (
              <Action key={action} label={label} icon={action === 'stillUsing' ? 'clock' : 'check'} secondary={action === 'stillUsing'}
                disabled={busy} run={() => dispatch({ type: 'updateLoan', action, note })} />
            ))}
          </Card>
        </Reveal>
      )}
      {!declined && (
        <Reveal delay={160}>
          <Card>
            <SectionHeading>Loan progress</SectionHeading>
            <HandoffTrack status={loan.status} from={previous} />
          </Card>
        </Reveal>
      )}
      {loan.usageNote || loan.returnNote ? (
        <Card>
          {loan.usageNote ? <InfoRow icon="clock" label="Borrower update" value={loan.usageNote} /> : null}
          {loan.returnNote ? <InfoRow icon="return" label="Return note" value={loan.returnNote} /> : null}
        </Card>
      ) : null}
    </>
  );
}

const usePassStyles = makeStyles((color, { shadow }) => ({
  card: { borderRadius: radius.xl - 4, backgroundColor: color.surface, overflow: 'hidden', boxShadow: shadow.float },
  hero: { padding: space.lg, paddingBottom: space.xl, gap: space.lg },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, flexWrap: 'wrap' },
  code: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: color.surface },
  codeText: { ...type.small, letterSpacing: 0.4 },
  heroMain: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  heroIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  headline: { ...type.heading, fontSize: 24, lineHeight: 30 },
  heroWhen: { ...type.bodyStrong },
  heroDetail: { ...type.body, color: color.ink },
  body: { padding: space.lg, gap: space.lg },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minWidth: 0 },
  title: { ...type.subheading, color: color.ink },
  custody: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  party: { width: 76, alignItems: 'center', gap: 6 },
  partyEnd: {},
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...type.small, fontSize: 14 },
  partyName: { ...type.small, color: color.ink2, textAlign: 'center' },
  partyNameEnd: {},
  wire: { flex: 1, height: 40, justifyContent: 'center' },
  wireLine: { height: 6, borderRadius: 3, backgroundColor: color.sunken, marginHorizontal: 4 },
  parcel: { position: 'absolute', left: 0, top: 3, borderRadius: radius.sm + 2, alignItems: 'center', justifyContent: 'center',
    backgroundColor: color.sun, boxShadow: shadow.card },
  checkIn: { position: 'absolute', left: 0, right: 0, top: -14, textAlign: 'center', ...type.small, color: color.waitInk },
}));
