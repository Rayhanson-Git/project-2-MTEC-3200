import { useState, type Dispatch } from 'react';
import { Pressable, StyleSheet, Switch, Text, View, useWindowDimensions } from 'react-native';
import {
  borrowerRequestIssue, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Route,
} from './demo';
import { Action, Card, EmptyState, Field, Heading, RecordRow, SectionHeading, StatusTag, colors, styles } from './ui';
import { PhotoGallery, PhotoPanel } from './listing-photo';
import { conditionLabels } from './listing-data';
import { Reveal } from './motion';

type Open = (route: Route) => void;

export function EquipmentScreen({ equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { open: Open }) {
  const [query, setQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const columns = width >= 368 && fontScale < 1.35 ? 2 : 1;
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const results = equipment.filter(item => {
    const available = equipmentAvailability(item, loans) === 'Available';
    const text = [item.name, item.lender, item.description].join(' ').toLocaleLowerCase();
    return (!availableOnly || available) && terms.every(term => text.includes(term));
  });

  return (
    <>
      <Heading title="Find equipment" detail="See what campus lenders have available to borrow." />
      <Field label="Search listings" value={query} change={setQuery} hint="Camera, tripod, or lender" maxLength={100} />
      <View style={market.filter}>
        <Text style={styles.label}>Available now</Text>
        <Switch accessibilityLabel="Show available equipment only" value={availableOnly}
          trackColor={{ true: colors.mint, false: colors.line }} onValueChange={setAvailableOnly} />
      </View>
      {results.length > 0 && <SectionHeading>{results.length === 1 ? '1 listing' : `${results.length} listings`}</SectionHeading>}
      {results.length === 0 && <EmptyState title={equipment.length ? 'No matching listings' : 'No listings yet'}
        detail={equipment.length ? 'Try a different search or turn off Available now.' : 'Check back after a lender posts equipment.'} />}
      <View style={market.grid}>
        {Array.from({ length: Math.ceil(results.length / columns) }, (_, row) => (
          <View key={results[row * columns].id} style={market.row}>
            {results.slice(row * columns, (row + 1) * columns).map(item => {
              const availability = equipmentAvailability(item, loans);
              return (
                <Pressable key={item.id} accessibilityRole="button"
                  accessibilityLabel={`${item.name}, lent by ${item.lender}, ${availability}`}
                  onPress={() => open({ page: 'request', itemId: item.id })}
                  style={({ pressed }) => [market.listing, pressed && market.pressed]}>
                  <PhotoPanel source={item.photos?.[0]?.source} height={columns === 2 ? 119 : 154} />
                  <Text style={styles.section}>{item.name}</Text>
                  <Text style={styles.caption}>{item.lender}</Text>
                  <StatusTag label={availability} tone={availability === 'Available' ? 'positive' : 'neutral'} />
                </Pressable>
              );
            })}
            {columns === 2 && row * columns + 1 >= results.length && <View style={market.spacer} />}
          </View>
        ))}
      </View>
    </>
  );
}

export function RequestScreen({ item, loans, busy = false, dispatch }: {
  item: Equipment;
  loans: DemoState['loans'];
  busy?: boolean;
  dispatch: Dispatch<DemoEvent>;
}) {
  const [expectedReturn, setExpectedReturn] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const [showRequest, setShowRequest] = useState(false);
  const issue = borrowerRequestIssue(item, loans);
  const availability = equipmentAvailability(item, loans);
  return (
    <>
      {(item.photos?.length ?? 0) > 0 && <PhotoGallery photos={item.photos ?? []} title={item.name} />}
      <Heading title={item.name} detail={`Lent by ${item.lender}`} />
      <View style={market.filter}>
        <StatusTag label={availability} tone={availability === 'Available' ? 'positive' : 'neutral'} />
        {item.condition && item.condition !== 'unspecified' && <StatusTag label={conditionLabels[item.condition]} />}
      </View>
      {!showRequest && !issue && <Action label="Request to borrow" icon="arrow" run={() => setShowRequest(true)} />}
      {issue ? <EmptyState title="Request unavailable" detail={issue} /> : showRequest && (
        <Reveal style={market.grid}>
          <SectionHeading>Request details</SectionHeading>
          <Card>
            <Field label="Expected return (optional)" value={expectedReturn}
              change={setExpectedReturn} hint="Friday afternoon" />
            <Field label="Note to lender (optional)" value={requestNote} change={setRequestNote} multiline />
          </Card>
          <Action label={busy ? 'Sending request…' : 'Send request'} icon="arrow" disabled={busy}
            run={() => dispatch({ type: 'request', expectedReturn, requestNote })} />
        </Reveal>
      )}
      <Card>
        {item.description && (
          <>
            <Text accessibilityRole="header" style={styles.label}>About this item</Text>
            <Text style={styles.body}>{item.description}</Text>
          </>
        )}
        <Text accessibilityRole="header" style={styles.label}>Pickup location</Text>
        <Text style={styles.body}>{item.pickupLocation}</Text>
      </Card>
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

const market = StyleSheet.create({
  filter: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  grid: { gap: 12, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: 10 },
  listing: { flex: 1, minWidth: 0, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 13, padding: 10, gap: 7 },
  pressed: { backgroundColor: colors.raised },
  spacer: { flex: 1, minWidth: 0 },
});
