import { useState, type Dispatch } from 'react';
import { Text } from 'react-native';
import {
  borrowerRequestIssue, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Route,
} from './demo';
import { Action, Card, EmptyState, Field, Heading, RecordRow, SectionHeading, StatusTag, styles } from './ui';

type Open = (route: Route) => void;

export function EquipmentScreen({ equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { open: Open }) {
  return (
    <>
      <Heading title="Equipment" detail="Browse gear from campus lending desks." />
      {equipment.length > 0 && <SectionHeading>{equipment.length === 1 ? '1 listing' : `${equipment.length} listings`}</SectionHeading>}
      {equipment.length === 0 && <EmptyState title="No listings yet" detail="Check back after a lender adds equipment." />}
      {equipment.map(item => {
        const availability = equipmentAvailability(item, loans);
        return <RecordRow key={item.id} title={item.name} detail={item.lender} badge={availability}
          tone={availability === 'Available' ? 'positive' : 'neutral'} icon={/camera/i.test(item.name) ? 'camera' : 'equipment'}
          action="View equipment" run={() => open({ page: 'request', itemId: item.id })} />;
      })}
    </>
  );
}

export function RequestScreen({ item, loans, dispatch }: {
  item: Equipment;
  loans: DemoState['loans'];
  dispatch: Dispatch<DemoEvent>;
}) {
  const [expectedReturn, setExpectedReturn] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const issue = borrowerRequestIssue(item, loans);
  const availability = equipmentAvailability(item, loans);
  return (
    <>
      <Heading title={item.name} detail={item.lender} />
      <Card>
        <StatusTag label={availability} tone={availability === 'Available' ? 'positive' : 'neutral'} />
        <Text style={styles.label}>Pickup location</Text>
        <Text style={styles.body}>{item.pickupLocation}</Text>
      </Card>
      {issue ? <EmptyState title="Request unavailable" detail={issue} /> : (
        <>
          <SectionHeading>Request details</SectionHeading>
          <Card>
            <Field label="Expected return (optional)" value={expectedReturn}
              change={setExpectedReturn} hint="Friday afternoon" />
            <Field label="Note to lender (optional)" value={requestNote} change={setRequestNote} multiline />
          </Card>
          <Action label="Send request" icon="arrow" run={() => dispatch({ type: 'request', expectedReturn, requestNote })} />
        </>
      )}
    </>
  );
}

export function ActivityScreen({ equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { open: Open }) {
  const active = loans.filter(loan => loan.status !== 'returned' && loan.status !== 'declined');
  const history = loans.filter(loan => loan.status === 'returned' || loan.status === 'declined');
  return (
    <>
      <Heading title="My activity" detail="Track approvals, pickups, and returns." />
      {loans.length === 0 && <EmptyState title="No requests yet" detail="Choose an item to send your first request." />}
      {[{ title: 'Active', records: active }, { title: 'Past requests', records: history }].map(group =>
        group.records.length > 0 && (
          <ActivityGroup key={group.title} title={group.title} loans={group.records} equipment={equipment} open={open} />
        ))}
    </>
  );
}

function ActivityGroup({ title, equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { title: string; open: Open }) {
  return (
    <>
      <SectionHeading>{title}</SectionHeading>
      {loans.map(loan => {
        const item = equipment.find(record => record.id === loan.equipmentId);
        if (!item) return null;
        const past = loan.status === 'returned' || loan.status === 'declined';
        return <RecordRow key={loan.id} title={item.name} detail={item.lender} icon="activity" badge={statusText[loan.status].title}
          tone={past ? 'closed' : loan.status === 'approved' ? 'positive' : 'waiting'} action="View request"
          run={() => open({ page: 'loan', loanId: loan.id, role: 'borrower' })} />;
      })}
    </>
  );
}
