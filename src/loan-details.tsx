import { formatSchedule } from './loan-schedule';
import { useEffect, useRef, useState, type Dispatch } from 'react';
import { Animated, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { allowedLoanActions, statusDetail, statusText, type DemoEvent, type Equipment, type Loan, type Role } from './demo';
import { ItemThumbnail } from './listing-photo';
import { HandoffMini, HandoffTrack, Perforation } from './handoff-line';
import { custody, passCode, recipientLabel, statusTone, type Custody } from './loan-stages';
import { Reveal, easeInOut, nativeDriver, useReducedMotion } from './motion';
import { Action, Card, Field, InfoRow, Kicker, StatusTag, styles } from './ui';
import { color, motion, radius, space, stroke, type } from './tokens';

/** Lender on the left, borrower on the right, and the item between them on whichever side holds it now. */
// How far along the line the item sits: with the lender, waiting to be checked in, or with the borrower.
const place: Record<Custody, number> = { lender: 0, checkIn: 0.5, borrower: 1 };
const custodyText: Record<Custody, string> = {
  lender: 'The item is with the lender.',
  borrower: 'The item is with the borrower.',
  checkIn: 'The return is reported and waiting for the desk to check it in.',
};

function CustodyLine({ lender, recipient, holder, from }: {
  lender: string;
  recipient: string;
  holder: Custody;
  from?: Custody;
}) {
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
  const SQUARE = 10;
  return (
    <View accessible accessibilityLabel={`From ${lender} to ${recipient}. ${custodyText[holder]}`} style={pass.custody}>
      <View style={pass.party}>
        <Text style={styles.infoLabel}>From</Text>
        <Text style={pass.partyName} numberOfLines={2}>{lender}</Text>
      </View>
      <View style={pass.wire} onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
        <View style={pass.wireLine} />
        <View style={[pass.end, pass.endLeft]} />
        <View style={[pass.end, pass.endRight]} />
        {holder === 'checkIn' && <Text style={pass.checkIn}>Check-in</Text>}
        {width > 0 && (
          <Animated.View style={[pass.item, { width: SQUARE, height: SQUARE,
            transform: [{ translateX: side.interpolate({ inputRange: [0, 1], outputRange: [8, width - SQUARE - 8] }) }] }]} />
        )}
      </View>
      <View style={[pass.party, pass.partyEnd]}>
        <Text style={styles.infoLabel}>To</Text>
        <Text style={pass.partyName} numberOfLines={2}>{recipient}</Text>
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
  const [note, setNote] = useState('');
  // Read once: later renders of the same step must not restart the animation.
  const previous = useRef(previousStatus).current;
  const actions = allowedLoanActions(role, loan.status);
  const declined = loan.status === 'declined';
  // Pickup details matter until the item is back; after that they are history.
  const pickupAhead = loan.status === 'approved';
  const facts = !declined && (loan.pickupLocation || loan.pickupAt || loan.expectedReturn || loan.decisionNote);
  return (
    <>
      <Reveal distance={14}>
        <View style={[pass.card, pickupAhead && pass.live, declined && pass.declined]}>
          <View style={pass.top}>
            <Kicker live={pickupAhead} tint={pickupAhead ? color.ink2 : color.ice}>Handoff pass</Kicker>
            <Text style={styles.kicker}>No. {passCode(loan.id)}</Text>
          </View>
          <View style={pass.header}>
            <ItemThumbnail item={item} size={64} />
            <View style={styles.rowCopy}>
              <Text accessibilityRole="header" style={pass.title}>{item.name}</Text>
              <Text style={styles.caption}>{item.lender}</Text>
            </View>
          </View>
          {!declined && <CustodyLine lender={item.lender} recipient={recipientLabel(role)} holder={custody(loan.status)}
            from={previous ? custody(previous) : undefined} />}
          <View style={pass.status}>
            <StatusTag label={statusText[loan.status].title} tone={statusTone(loan.status)} />
            <Text style={styles.bodyInk}>{statusDetail(loan.status, role)}</Text>
            {declined && loan.decisionNote ? <InfoRow icon="note" label="Lender’s note" value={loan.decisionNote} /> : null}
            {declined && loan.expectedReturn
              ? <InfoRow icon="return" label="Proposed return" value={formatSchedule(loan.expectedReturn)} /> : null}
          </View>
          {actions.length > 0 && (
            <View style={pass.actions}>
              <Text accessibilityRole="header" style={[styles.kicker, pass.actionsLabel]}>Next action</Text>
              {/* Locked while saving: the form starts fresh once the step is saved, so nothing typed meanwhile is lost. */}
              {role === 'borrower' && <Field label="Update or return note (optional)" value={note} change={setNote} multiline disabled={busy} />}
              {[...actions].reverse().map(({ action, label }) => (
                <Action key={action} label={label} icon={action === 'stillUsing' ? 'activity' : 'check'} secondary={action === 'stillUsing'}
                  disabled={busy} run={() => dispatch({ type: 'updateLoan', action, note })} />
              ))}
            </View>
          )}
          <Perforation />
          {declined ? (
            <View style={pass.declinedLine}><HandoffMini status="declined" /></View>
          ) : (
            <View style={pass.trackBlock}>
              <Text style={styles.kicker}>Loan progress</Text>
              <HandoffTrack status={loan.status} from={previous} />
            </View>
          )}
          {facts ? (
            <>
              <Perforation />
              <View style={pass.facts}>
                <Text accessibilityRole="header" style={[styles.kicker, pickupAhead && pass.factsLive]}>
                  {!pickupAhead ? 'Pickup and return' : role === 'borrower' ? 'Your pickup' : 'Pickup appointment'}
                </Text>
                {loan.pickupLocation ? <InfoRow icon="pin" label="Where" value={loan.pickupLocation} emphasis={pickupAhead} /> : null}
                {loan.pickupAt ? <InfoRow icon="clock" label="When" value={formatSchedule(loan.pickupAt)} emphasis={pickupAhead} /> : null}
                {loan.decisionNote ? <InfoRow icon="note" label="Directions" value={loan.decisionNote} /> : null}
                {loan.expectedReturn ? <InfoRow icon="return" label="Proposed return" value={formatSchedule(loan.expectedReturn)} /> : null}
              </View>
            </>
          ) : null}
        </View>
      </Reveal>
      {loan.usageNote || loan.returnNote ? (
        <Card>
          {loan.usageNote ? <InfoRow icon="activity" label="Borrower update" value={loan.usageNote} /> : null}
          {loan.returnNote ? <InfoRow icon="return" label="Return note" value={loan.returnNote} /> : null}
        </Card>
      ) : null}
    </>
  );
}

const pass = StyleSheet.create({
  card: { gap: space.lg, padding: space.lg, borderRadius: radius.lg, borderWidth: stroke.hair, borderColor: color.rule,
    backgroundColor: color.surface, overflow: 'hidden' },
  live: { borderColor: color.ink2, backgroundColor: color.raised },
  declined: { borderColor: color.hairline },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, minWidth: 0 },
  title: { ...type.heading, color: color.ink },
  status: { gap: space.sm },
  facts: { gap: space.md },
  factsLive: { color: color.ink },
  trackBlock: { gap: space.xs },
  declinedLine: { paddingVertical: space.xs },
  actions: { gap: space.md },
  actionsLabel: { color: color.ink },
  custody: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  party: { maxWidth: '34%', gap: 2 },
  partyEnd: { alignItems: 'flex-end' },
  partyName: { ...type.label, fontSize: 14, color: color.ink },
  wire: { flex: 1, height: 20, justifyContent: 'center' },
  wireLine: { height: 1, backgroundColor: color.rule, marginHorizontal: 3 },
  end: { position: 'absolute', top: 6.5, width: 7, height: 7, borderRadius: 4, borderWidth: 1, borderColor: color.ice, backgroundColor: color.ground },
  endLeft: { left: 0 },
  endRight: { right: 0 },
  item: { position: 'absolute', left: 0, top: 5, borderRadius: 2.5, backgroundColor: color.signal },
  checkIn: { position: 'absolute', left: 0, right: 0, top: -10, textAlign: 'center', ...type.mono, color: color.wait, textTransform: 'uppercase' },
});
