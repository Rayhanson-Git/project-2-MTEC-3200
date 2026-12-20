import { formatSchedule } from './loan-schedule';
import { useState, type Dispatch } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { allowedLoanActions, statusDetail, statusText, type DemoEvent, type Equipment, type Loan, type Role, type Status } from './demo';
import { listingArt } from './illustrations';
import { PhotoPanel } from './listing-photo';
import { Reveal } from './motion';
import { Action, Card, Field, Heading, InfoRow, SectionHeading, StatusTag, colors, styles } from './ui';

const stages: { status: Status; label: string }[] = [
  { status: 'pending', label: 'Requested' },
  { status: 'approved', label: 'Approved for pickup' },
  { status: 'onLoan', label: 'Collected' },
  { status: 'returnReported', label: 'Return reported' },
  { status: 'returned', label: 'Receipt confirmed' },
];

function LoanProgress({ status }: { status: Status }) {
  if (status === 'declined') return null;
  const current = stages.findIndex(stage => stage.status === status);
  return (
    <Card>
      <Text accessibilityRole="header" style={styles.label}>Loan progress</Text>
      {stages.map((stage, index) => (
        <View key={stage.status} style={timeline.row}>
          {index === current
            ? <Reveal key={status} distance={3}><View style={[timeline.marker, timeline.current]} /></Reveal>
            : <View style={[timeline.marker, index < current && timeline.reached]} />}
          <Text style={[styles.body, index === current && timeline.currentLabel]}>{stage.label}</Text>
          {index === current && <Text style={timeline.now}>Current</Text>}
        </View>
      ))}
    </Card>
  );
}

export function LoanDetails({ item, loan, role, busy, dispatch }: {
  item: Equipment;
  loan: Loan;
  role: Role;
  busy: boolean;
  dispatch: Dispatch<DemoEvent>;
}) {
  const [note, setNote] = useState('');
  const actions = allowedLoanActions(role, loan.status);
  const declined = loan.status === 'declined';
  // Pickup details matter until the item is back; after that they are history.
  const pickupAhead = loan.status === 'approved';
  return (
    <>
      <View style={pass.header}>
        <View style={pass.thumb}>
          <PhotoPanel source={item.photos?.[0]?.source} height={64} crop art={listingArt(item.category)} />
        </View>
        <View style={styles.rowCopy}>
          <Heading title={item.name} detail={item.lender} />
        </View>
      </View>
      <Card>
        <StatusTag label={statusText[loan.status].title} tone={loan.status === 'approved' ? 'positive'
          : loan.status === 'returned' || declined ? 'closed' : 'waiting'} />
        <Text style={styles.body}>{statusDetail(loan.status, role)}</Text>
        {declined && loan.decisionNote ? <InfoRow icon="activity" label="Lender’s note" value={loan.decisionNote} /> : null}
        {declined && loan.expectedReturn
          ? <InfoRow icon="return" label="Proposed return" value={formatSchedule(loan.expectedReturn)} /> : null}
      </Card>
      {!declined && (loan.pickupLocation || loan.pickupAt || loan.expectedReturn) ? (
        <View style={[pass.card, pickupAhead && pass.ahead]}>
          <Text accessibilityRole="header" style={pass.kicker}>{!pickupAhead ? 'Pickup and return' : role === 'borrower' ? 'Your pickup' : 'Pickup appointment'}</Text>
          {loan.pickupLocation ? <InfoRow icon="pin" label="Where" value={loan.pickupLocation} emphasis={pickupAhead} /> : null}
          {loan.pickupAt ? <InfoRow icon="clock" label="When" value={formatSchedule(loan.pickupAt)} emphasis={pickupAhead} /> : null}
          {loan.decisionNote ? <InfoRow icon="activity" label="Directions" value={loan.decisionNote} /> : null}
          {loan.expectedReturn ? <InfoRow icon="return" label="Proposed return" value={formatSchedule(loan.expectedReturn)} /> : null}
        </View>
      ) : null}
      {loan.usageNote || loan.returnNote ? (
        <Card>
          {loan.usageNote ? <InfoRow icon="activity" label="Borrower update" value={loan.usageNote} /> : null}
          {loan.returnNote ? <InfoRow icon="return" label="Return note" value={loan.returnNote} /> : null}
        </Card>
      ) : null}
      {actions.length > 0 && (
        <>
          <SectionHeading>Next action</SectionHeading>
          {/* Locked while saving: the form starts fresh once the step is saved, so nothing typed meanwhile is lost. */}
          {role === 'borrower' && <Field label="Update or return note (optional)" value={note} change={setNote} multiline disabled={busy} />}
          {[...actions].reverse().map(({ action, label }) => (
            <Action key={action} label={label} secondary={action === 'stillUsing'} disabled={busy}
              run={() => dispatch({ type: 'updateLoan', action, note })} />
          ))}
        </>
      )}
      <LoanProgress status={loan.status} />
    </>
  );
}

const pass = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 13, minWidth: 0 },
  thumb: { width: 64, flexShrink: 0 },
  card: { gap: 13, padding: 15, borderRadius: 17, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  ahead: { borderColor: colors.accent, backgroundColor: colors.raised },
  kicker: { color: colors.accent, fontSize: 13, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
});

const timeline = StyleSheet.create({
  row: { minHeight: 26, flexDirection: 'row', alignItems: 'center', gap: 11 },
  marker: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.muted },
  reached: { backgroundColor: colors.mint, borderColor: colors.mint },
  current: { backgroundColor: colors.accent, borderColor: colors.accent },
  currentLabel: { color: colors.text, fontWeight: '700' },
  now: { color: colors.accent, fontSize: 12, fontWeight: '700', marginStart: 'auto' },
});
