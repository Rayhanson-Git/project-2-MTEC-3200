import { formatSchedule } from './loan-schedule';
import { useState, type Dispatch } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { allowedLoanActions, statusText, type DemoEvent, type Equipment, type Loan, type Role, type Status } from './demo';
import { Reveal } from './motion';
import { Action, Card, Field, Heading, SectionHeading, StatusTag, colors, styles } from './ui';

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

export function LoanDetails({ item, loan, role, dispatch }: {
  item: Equipment;
  loan: Loan;
  role: Role;
  dispatch: Dispatch<DemoEvent>;
}) {
  const [note, setNote] = useState('');
  const status = statusText[loan.status];
  const actions = allowedLoanActions(role, loan.status);
  return (
    <>
      <Heading title={item.name} detail={item.lender} />
      <Card>
        <StatusTag label={status.title} tone={loan.status === 'approved' ? 'positive'
          : loan.status === 'returned' || loan.status === 'declined' ? 'closed' : 'waiting'} />
        <Text style={styles.body}>{status.detail}</Text>
        {loan.pickupLocation && (
          <>
            <Text style={styles.label}>Pickup location</Text>
            <Text style={styles.body}>{loan.pickupLocation}</Text>
          </>
        )}
        {loan.pickupAt && <Text style={styles.body}>Pickup time: {formatSchedule(loan.pickupAt)}</Text>}
        {loan.decisionNote && <Text style={styles.body}>{loan.decisionNote}</Text>}
        {loan.expectedReturn && <Text style={styles.body}>Expected return: {formatSchedule(loan.expectedReturn)}</Text>}
        {loan.usageNote && <Text style={styles.body}>Borrower update: {loan.usageNote}</Text>}
        {loan.returnNote && <Text style={styles.body}>Return note: {loan.returnNote}</Text>}
      </Card>
      {actions.length > 0 && (
        <>
          <SectionHeading>Next action</SectionHeading>
          {role === 'borrower' && <Field label="Update or return note (optional)" value={note} change={setNote} multiline />}
          {[...actions].reverse().map(({ action, label }) => (
            <Action key={action} label={label} secondary={action === 'stillUsing'}
              run={() => dispatch({ type: 'updateLoan', action, note })} />
          ))}
        </>
      )}
      <LoanProgress status={loan.status} />
    </>
  );
}

const timeline = StyleSheet.create({
  row: { minHeight: 26, flexDirection: 'row', alignItems: 'center', gap: 11 },
  marker: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.muted },
  reached: { backgroundColor: colors.mint, borderColor: colors.mint },
  current: { backgroundColor: colors.accent, borderColor: colors.accent },
  currentLabel: { color: colors.text, fontWeight: '700' },
  now: { color: colors.accent, fontSize: 12, fontWeight: '700', marginStart: 'auto' },
});
