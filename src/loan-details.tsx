import { useState, type Dispatch } from 'react';
import { Text } from 'react-native';
import { allowedLoanActions, statusText, type DemoEvent, type Equipment, type Loan, type Role } from './demo';
import { Action, Card, Field, Heading, StatusTag, styles } from './ui';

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
        {loan.decisionNote && <Text style={styles.body}>{loan.decisionNote}</Text>}
        {loan.expectedReturn && <Text style={styles.body}>Expected return: {loan.expectedReturn}</Text>}
        {loan.usageNote && <Text style={styles.body}>Borrower update: {loan.usageNote}</Text>}
        {loan.returnNote && <Text style={styles.body}>Return note: {loan.returnNote}</Text>}
      </Card>
      {actions.length > 0 && (
        <Card>
          {role === 'borrower' && <Field label="Update or return note (optional)" value={note} change={setNote} />}
          {actions.map(({ action, label }) => (
            <Action key={action} label={label} secondary={action === 'stillUsing'} run={() => dispatch({ type: 'updateLoan', action, note })} />
          ))}
        </Card>
      )}
    </>
  );
}
