import { useEffect, useState, type Dispatch } from 'react';
import { Animated, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { radius, space, stroke, touch, touchComfort, type } from './tokens';
import { makeStyles, useTheme } from './theme';
import {
  borrowerRequestIssue, equipmentAvailability, statusText,
  type DemoEvent, type DemoState, type Equipment, type Route,
} from './demo';
import { Action, Card, EmptyState, Eyebrow, FieldError, Heading, RecordRow, SectionHeading, StatusTag, useFocusRing, useUi } from './ui';
import { ItemThumbnail, PhotoGallery, PhotoPanel } from './listing-photo';
import { categoryLabels, type CatalogFilters, type EquipmentCategory } from './listing-data';
import { Reveal, Skeleton, haptic, stagger, usePressMotion } from './motion';
import { HandoffProgress } from './handoff-line';
import { statusTone } from './loan-stages';
import { CatalogCard, FilterChip, ListingSource } from './catalog-ui';
import { Icon } from './icons';
import { SchedulePicker } from './schedule-picker';
import { listingArt, listingTile } from './illustrations';

type Open = (route: Route) => void;

export function EquipmentScreen({ equipment, loans, initialFilters, focusSearch, search, openItem }: Pick<DemoState, 'equipment' | 'loans'> & {
  initialFilters?: CatalogFilters;
  focusSearch?: boolean;
  search: (query: string) => Promise<Equipment[]>;
  openItem: (item: Equipment, filters: CatalogFilters) => void;
}) {
  const market = useMarket();
  const styles = useUi();
  const { color } = useTheme();
  const [filters, setFilters] = useState<CatalogFilters>(initialFilters ?? {});
  const [showDepartments, setShowDepartments] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const { query = '', availableOnly = false, department, category, layout = 'grid' } = filters;
  const searchText = query.trim();
  const [retry, setRetry] = useState(0);
  const [response, setResponse] = useState<{ query: string; retry: number; items?: Equipment[] }>();
  useEffect(() => {
    if (!searchText) return;
    let current = true;
    const timeout = setTimeout(() => {
      void search(searchText).then(items => {
        if (current) setResponse({ query: searchText, retry, items });
      }).catch(() => {
        if (current) setResponse({ query: searchText, retry });
      });
    }, 250);
    return () => { current = false; clearTimeout(timeout); };
  }, [search, searchText, retry]);
  const searchResponse = response?.query === searchText && response.retry === retry ? response : undefined;
  const searching = Boolean(searchText && !searchResponse);
  const failed = Boolean(searchText && searchResponse && !searchResponse.items);
  const source = searchText ? searchResponse?.items ?? [] : equipment;
  const { width, fontScale } = useWindowDimensions();
  const columns = layout === 'grid' && width >= 370 && fontScale < 1.3 ? 2 : 1;
  const options = [...equipment, ...source];
  const departments = [...new Set(options.flatMap(item => item.department ? [item.department] : []))]
    .sort((first, second) => first.localeCompare(second));
  const categories = Object.keys(categoryLabels).filter(key => options.some(item => item.category === key)) as EquipmentCategory[];
  const results = source.filter(item => {
    const available = equipmentAvailability(item, loans) === 'Available';
    return (!availableOnly || available) && (!department || item.department === department)
      && (!category || item.category === category);
  });
  const hasFilters = Boolean(query.trim() || availableOnly || department || category);

  return (
    <>
      <Heading eyebrow="Catalog" title="Browse equipment" />
      <View style={[market.search, searchFocused && market.searchFocused]}>
        <Icon name="search" color={color.brandInk} size={22} />
        <TextInput accessibilityLabel="Search equipment" autoFocus={focusSearch} autoCapitalize="none" autoCorrect={false}
          returnKeyType="search" maxLength={100} placeholder="Cameras, mics, labs or lenders" placeholderTextColor={color.muted}
          onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)} selectionColor={color.brand}
          style={market.searchInput} value={query} onChangeText={value => setFilters(current => ({ ...current, query: value }))} />
        {query.length > 0 && <ClearSearch run={() => setFilters(current => ({ ...current, query: '' }))} />}
      </View>
      {categories.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
          contentContainerStyle={market.chips}>
          <FilterChip label="Everything" selected={category === undefined} run={() => setFilters(current => ({ ...current, category: undefined }))} />
          {categories.map(key => (
            <FilterChip key={key} label={categoryLabels[key]} selected={category === key}
              run={() => setFilters(current => ({ ...current, category: key }))} />
          ))}
        </ScrollView>
      )}
      <View style={market.filter}>
        <FilterChip label="Available now" selected={availableOnly}
          run={() => setFilters(current => ({ ...current, availableOnly: !current.availableOnly }))} />
        {departments.length > 0 && (
          <FilterChip label={department ?? 'Departments'} icon="building" selected={Boolean(department || showDepartments)}
            expanded={showDepartments} run={() => setShowDepartments(current => !current)} />
        )}
      </View>
      {showDepartments && departments.length > 0 && (
        <Reveal style={market.departmentFilters} distance={6}>
          <FilterChip label="All departments" selected={!department} run={() => {
            setFilters(current => ({ ...current, department: undefined }));
            setShowDepartments(false);
          }} />
          {departments.map(name => (
            <FilterChip key={name} label={name} selected={department === name} run={() => {
              setFilters(current => ({ ...current, department: name }));
              setShowDepartments(false);
            }} />
          ))}
        </Reveal>
      )}
      <View style={market.results}>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={market.count}>
          {searching ? 'Searching…' : failed ? 'Search is unavailable' : results.length === 1 ? '1 thing to borrow' : `${results.length} things to borrow`}
        </Text>
        <View style={market.layout}>
          {(['grid', 'list'] as const).map(view => (
            <LayoutOption key={view} view={view} selected={layout === view}
              run={() => setFilters(current => ({ ...current, layout: view }))} />
          ))}
        </View>
      </View>
      {hasFilters && <FilterChip label="Clear filters" icon="close" run={() => { setFilters({ layout }); setShowDepartments(false); }} />}
      {failed && <Action secondary label="Retry search" run={() => setRetry(count => count + 1)} />}
      {searching && <SearchPlaceholder columns={columns} list={layout === 'list'} />}
      {!searching && !failed && results.length === 0 && <EmptyState title={hasFilters ? 'No matching equipment' : 'No equipment listed'}
        detail={hasFilters ? 'Try another word, or clear the filters to see everything.' : 'Check back soon. Campus lenders add new gear all the time.'} />}
      <View style={market.grid}>
        {!searching && Array.from({ length: Math.ceil(results.length / columns) }, (_, row) => (
          <Reveal key={`${layout}-${results[row * columns].id}`} delay={stagger(row)} style={market.row}>
            {results.slice(row * columns, (row + 1) * columns).map(item => {
              const availability = equipmentAvailability(item, loans);
              return <CatalogCard key={item.id} item={item} availability={availability} compact={columns === 2} list={layout === 'list'}
                open={() => openItem(item, filters)} />;
            })}
            {columns === 2 && row * columns + 1 >= results.length && <View style={market.spacer} />}
          </Reveal>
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
  const market = useMarket();
  const styles = useUi();
  const [expectedReturn, setExpectedReturn] = useState<Date>();
  const [showRequest, setShowRequest] = useState(false);
  const issue = borrowerRequestIssue(item, loans);
  const availability = equipmentAvailability(item, loans);
  return (
    <>
      {(item.photos?.length ?? 0) > 0
        ? <PhotoGallery photos={item.photos ?? []} title={item.name} />
        : <PhotoPanel height={240} round={radius.lg} art={listingArt(item.category)} backdrop={listingTile(item.category)} />}
      <Heading eyebrow={item.category ? categoryLabels[item.category] : 'Equipment'} title={item.name} />
      <View style={market.filter}>
        <StatusTag label={availability === 'Reserved or on loan' ? 'On loan right now' : availability === 'Available' ? 'Available to borrow' : availability}
          tone={availability === 'Available' ? 'positive' : 'closed'} />
      </View>
      <ListingSource item={item} />
      {!showRequest && !issue && <Action label="Request to borrow" icon="arrow" run={() => setShowRequest(true)} />}
      {issue ? <EmptyState title="Not available to request" detail={issue} /> : showRequest && (
        <Reveal style={market.grid}>
          <Card tone="tint">
            <View style={market.draftTop}>
              <Eyebrow icon="note">Your request</Eyebrow>
              <Text style={styles.caption}>To {item.lender}</Text>
            </View>
            <SchedulePicker label="Proposed return" value={expectedReturn} change={setExpectedReturn} />
            {expectedReturn && expectedReturn.getTime() <= Date.now()
              ? <FieldError text="Choose a return date and time in the future." />
              : <Text style={styles.caption}>When would you bring it back? The lender sets a pickup before then.</Text>}
            <Action label={busy ? 'Sending request…' : 'Send request'} icon="arrow" disabled={busy || !expectedReturn || expectedReturn.getTime() <= Date.now()}
              run={() => { if (expectedReturn) dispatch({ type: 'request', expectedReturn: expectedReturn.toISOString(), requestNote: '' }); }} />
          </Card>
        </Reveal>
      )}
      {item.description ? (
        <View style={market.about}>
          <SectionHeading>About this item</SectionHeading>
          <Text style={styles.bodyInk}>{item.description}</Text>
        </View>
      ) : null}
    </>
  );
}

export function ActivityScreen({ equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { open: Open }) {
  const active = loans.filter(loan => loan.status !== 'returned' && loan.status !== 'declined');
  const history = loans.filter(loan => loan.status === 'returned' || loan.status === 'declined');
  return (
    <>
      <Heading eyebrow="Your loans" title="My activity" detail="Every request, pickup and return, in one place." />
      {loans.length === 0 && <EmptyState title="No requests yet" detail="Find something in the catalog and send your first request." />}
      {[{ title: 'In progress', records: active }, { title: 'Past requests', records: history }].map(group =>
        group.records.length > 0 && (
          <ActivityGroup key={group.title} title={group.title} loans={group.records} equipment={equipment} open={open} />
        ))}
    </>
  );
}

function ActivityGroup({ title, equipment, loans, open }: Pick<DemoState, 'equipment' | 'loans'> & { title: string; open: Open }) {
  return (
    <>
      <SectionHeading count={loans.length}>{title}</SectionHeading>
      {loans.map((loan, position) => {
        const item = equipment.find(record => record.id === loan.equipmentId);
        if (!item) return null;
        return (
          <Reveal key={loan.id} delay={stagger(position)}>
            <RecordRow title={item.name} detail={item.lender} icon="activity" badge={statusText[loan.status].title}
              thumbnail={<ItemThumbnail item={item} size={56} />} meta={<HandoffProgress status={loan.status} />}
              tone={statusTone(loan.status)} action="View request"
              run={() => open({ page: 'loan', loanId: loan.id, role: 'borrower' })} />
          </Reveal>
        );
      })}
    </>
  );
}

function ClearSearch({ run }: { run: () => void }) {
  const market = useMarket();
  const styles = useUi();
  const { color } = useTheme();
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={[market.clear, ring.focused && styles.focusRing]} onPress={() => { haptic.tap(); run(); }}>
      <Icon name="close" color={color.ink2} size={18} />
    </Pressable>
  );
}

/** Grid or list, as two small icon toggles. */
function LayoutOption({ view, selected, run }: { view: 'grid' | 'list'; selected: boolean; run: () => void }) {
  const market = useMarket();
  const styles = useUi();
  const { color } = useTheme();
  const ring = useFocusRing();
  const { scale, pressIn, pressOut } = usePressMotion(0.9);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={view === 'grid' ? 'Grid' : 'List'} accessibilityState={{ selected }}
      onPress={() => { haptic.tap(); run(); }} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}>
      <Animated.View style={[market.layoutOption, selected && market.layoutSelected, ring.focused && styles.focusRing, { transform: [{ scale }] }]}>
        <Icon name={view} color={selected ? color.onBrand : color.ink2} size={19} />
      </Animated.View>
    </Pressable>
  );
}

/** Placeholder cards while a search is on its way. */
function SearchPlaceholder({ columns, list }: { columns: number; list: boolean }) {
  const market = useMarket();
  return (
    <View accessible={false} style={market.grid}>
      {[0, 1].map(row => (
        <View key={row} style={market.row}>
          {Array.from({ length: columns }, (_, column) => (
            <View key={column} style={[market.placeholder, list && market.placeholderList]}>
              <Skeleton height={list ? 72 : 120} width={list ? 72 : undefined} round={radius.md} />
              <View style={market.placeholderLines}>
                <Skeleton height={12} width="70%" />
                <Skeleton height={10} width="45%" />
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const webInput = { outlineWidth: 0 };

const useMarket = makeStyles((color, { shadow }) => ({
  search: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingLeft: space.lg, paddingRight: space.xs, minHeight: 58,
    backgroundColor: color.surface, borderColor: 'transparent', borderWidth: stroke.bold, borderRadius: radius.pill, boxShadow: shadow.card },
  searchFocused: { borderColor: color.brand },
  searchInput: { ...type.body, flex: 1, minWidth: 0, color: color.ink, paddingVertical: space.sm, minHeight: 48, ...webInput },
  clear: { width: touchComfort, minHeight: touch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill,
    borderWidth: stroke.bold, borderColor: 'transparent' },
  chips: { flexDirection: 'row', gap: space.sm, paddingVertical: 2, paddingHorizontal: 2 },
  filter: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm },
  departmentFilters: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, padding: space.md, backgroundColor: color.sunken,
    borderRadius: radius.lg - 4 },
  results: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, paddingTop: space.xs },
  count: { ...type.subheading, color: color.ink, flexShrink: 1 },
  layout: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: radius.pill, backgroundColor: color.sunken },
  layoutOption: { width: touch, height: touch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill,
    borderWidth: stroke.bold, borderColor: 'transparent' },
  layoutSelected: { backgroundColor: color.brand },
  grid: { gap: space.md, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: space.md },
  spacer: { flex: 1, minWidth: 0 },
  placeholder: { flex: 1, minWidth: 0, gap: space.md, padding: space.sm, borderRadius: radius.lg, backgroundColor: color.surface },
  placeholderList: { flexDirection: 'row', alignItems: 'center' },
  placeholderLines: { flex: 1, gap: space.sm },
  draftTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  about: { gap: space.sm },
}));
