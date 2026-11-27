# Architecture & Implementation Plan: Skin Health Journey Card in History Page

## 1. Executive Summary & Objective

The objective of this task is to design, architect, and implement the **Skin Health Journey Card** (`SkinHealthJourneyCard`) component within the AureSkin **History Page** (`HistoryPage.tsx` / `s1_HistoryList.tsx`), faithfully matching the visual ground truth provided in the user reference design:

![Skin Health Journey Reference](file:///c:/Users/Thea/Documents/DLSUD/AureSkin/frontend/implementation_plans/page/target_images/skin_health_journey.png)

### Key Objectives:
1. **Toggleable Journey Container (`SkinHealthJourneyCard`):** A local component placed prominently below the `SearchBar` and above the history list entries. Features a native toggle switch (`Switch`) in the top right to turn the journey view ON or OFF. When toggled OFF, it collapses gracefully to preserve vertical screen real estate for the scan list while allowing one-tap reactivation.
2. **Time Range Filtering (`Week` / `Month` / `Year` / `Specific Range`):** Allows users to filter their scan trajectory across defined temporal intervals:
   - **Week:** Past 7 days
   - **Month:** Past 30 days (default active view, matching reference)
   - **Year:** Past 365 days
   - **Specific Range:** Custom start and end date selection powered by AureSkin's shared `CalendarPickerModal`.
3. **Latest Health Status & Score Badges:** Top-right section of the card displays:
   - **Skin Health Tier Badge:** e.g., `"Optimal Balance"` (solid green pill matching `getHealthScoreTier` / `bg-status-success`).
   - **Circular Score Gauge Badge:** Miniature circular progress ring displaying the latest health score percentage (e.g., `"89%"`).
4. **Responsive Linear Graph (SVG):**
   - **Y-Axis:** Represents the skin health score scale (0%–100%) with small percentage text indicators and vertical axis label `"Health Score"`.
   - **X-Axis:** Represents the chronological progression of scans with specific formatted scan dates per point and horizontal axis label `"Dates"`.
   - **Data Points & Connecting Line:** Chronological stroke line (`theme.colors.primary` `#6B7B4C`) with distinct circular bullet markers (`Circle`) on each recorded scan date.
   - **Interactive Points:** Tapping a scan point highlights the score, date, and detected skin type.

---

## 2. Visual & Structural Design Analysis (Reference Image Ground Truth)

```
┌────────────────────────────────────────────────────────────────────────┐
│  ☰  History                                               (AppHeader)  │ ← Primary Olive (#6B7B4C)
├────────────────────────────────────────────────────────────────────────┤
│ ╭────────────────────────────────────────────────────────────────────╮ │ ← White Curved Sheet (rounded-t-card)
│ │  [ 🔍 search history                                   ] [ 🎛️ ]     │ │ ← SearchBar (Style 2)
│ │                                                                    │ │
│ │  ┌──────────────────────────────────────────────────────────────┐  │ │
│ │  │ Skin Health Journey                                 [ ON 🔘] │  │ │ ← SkinHealthJourneyCard Header
│ │  │                                                              │  │ │
│ │  │ [ Month ▼ ]                    [ Optimal Balance ]   ( 89% ) │  │ │ ← Range Selector & Latest Badges
│ │  │                                                              │  │ │
│ │  │ Health Score                                                 │  │ │
│ │  │  100% │                                           ● (89%)    │  │ │ ← Linear SVG Graph
│ │  │   75% │                                  ●                   │  │ │   - Connected primary stroke
│ │  │   50% │             ●                    │                   │  │ │   - Dot per scan
│ │  │   25% │    ●────────┘                    │                   │  │ │   - Y-axis percentages
│ │  │       └──────────────────────────────────┴─────────────────  │  │ │   - X-axis specific dates
│ │  │             Oct 6         Oct 12               Oct 18        │  │ │
│ │  │                              Dates                           │  │ │
│ │  └──────────────────────────────────────────────────────────────┘  │ │
│ │                                                                    │ │
│ │  ┌──────────┬──────────────────────────────────────────┬────────┐  │ │
│ │  │  Thumb   │ Oct 18, 2026               [88% Healthy] │  ···   │  │ │ ← HistoryListItem List
│ │  │          │ [ Combination ]                          │        │  │ │
│ │  │          │ [ Skin Redness ]                         │        │  │ │
│ │  └──────────┴──────────────────────────────────────────┴────────┘  │ │
│ ╰────────────────────────────────────────────────────────────────────╯ │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Strict Design Token & Styling Adherence (`aureskin-frontend-rules`)

All styling strictly enforces AureSkin design tokens configured in `frontend/tailwind.config.js` and `frontend/src/shared/theme/index.ts`:

### 3.1 Color Tokens
| UI Element | Token / Class | Source |
|---|---|---|
| Card Container | `bg-card border border-border rounded-card` | Tailwind / Theme |
| Card Title | `text-text font-sans-bold text-body` | Tailwind / Inter 700 |
| Toggle Switch | `trackColor={{ false: theme.colors.border, true: theme.colors.secondary }}` | `theme.colors` |
| Range Selector Button | `bg-secondary text-neutral-white font-sans-medium text-caption rounded-badge px-3 py-1.5` | Tailwind / Inter 500 |
| Skin Health Tier Badge | `bg-status-success text-neutral-white font-sans-bold text-caption rounded-badge px-3 py-1` | Tailwind / Inter 700 |
| Score Circular Gauge | `border-accent text-accent font-sans-bold text-extrasmall rounded-full` | `theme.colors.accent` |
| Graph Polyline / Dots | `stroke={theme.colors.primary}` (`#6B7B4C`), `fill={theme.colors.primary}` | `theme.colors.primary` |
| Graph Axes Lines | `stroke={theme.colors.border}` (`#E8E0D8`) or `stroke={theme.colors.secondaryLight}` | `theme.colors` |
| Graph Axis Text / Ticks | `fill={theme.colors.muted}` (`#8A8A8A`), `fill={theme.colors.text}` (`#2D2D2D`) | `theme.colors` |

### 3.2 Typography & Radius Rules
- **No generic or arbitrary text sizes:** Strictly use `text-body` (16px), `text-body-sm` (14px), `text-caption` (12px), `text-label` (14px), `text-extrasmall` (10px).
- **No un-prefixed font families:** Strictly use `font-sans` (Inter 400), `font-sans-medium` (Inter 500), `font-sans-bold` (Inter 700).
- **Preset radii only:** `rounded-card` (16px) for the card, `rounded-badge` (20px) for status and filter pills, `rounded-full` (9999px) for the circular score gauge.

---

## 4. MVVM Architecture & File Changes

```
frontend/src/features/history/
├── model/
│   ├── history_types.ts                  ← [MODIFY] Add JourneyTimeRange, JourneyScanPoint, SkinHealthJourneyState
│   ├── history_mock.ts                   ← [VERIFY] Existing rich chronological scan dates
│   └── history_api.ts                    ← [UNCHANGED] Standard fetch & pagination
│
├── viewmodel/
│   └── useHistory.ts                     ← [MODIFY] Add journey toggle, timeRange filter, derived graph points & latest score
│
└── view/
    ├── HistoryPage.tsx                   ← [UNCHANGED] Root page layout shell
    ├── containers/
    │   └── s1_HistoryList.tsx            ← [MODIFY] Render SkinHealthJourneyCard in ListHeaderComponent
    └── components/
        ├── SkinHealthJourneyCard.tsx     ← [NEW] Main local card component with toggle, badges & SVG graph
        ├── JourneyLinearGraph.tsx        ← [NEW] Dedicated SVG linear graph renderer (responsive coordinates)
        └── PopUpJourneyRangeModal.tsx    ← [NEW] Modal/Panel for switching Week / Month / Year / Custom Range
```

---

## 5. Detailed Component & Implementation Breakdown

### 5.1 Model Extension (`model/history_types.ts`)

```typescript
export type JourneyTimeRange = 'week' | 'month' | 'year' | 'custom';

export interface JourneyScanPoint {
  id: string;
  date: string;              // ISO string e.g. "2026-10-18T09:30:00.000Z"
  formattedDate: string;      // e.g. "Oct 18"
  numericDate: number;        // timestamp in ms
  healthScore: number;        // e.g. 88
  skinType: string | null;    // e.g. "Combination"
  conditions: string[];       // e.g. ["Skin Redness"]
}

export interface CustomDateRange {
  startDate: string | null;   // "YYYY-MM-DD"
  endDate: string | null;     // "YYYY-MM-DD"
}
```

---

### 5.2 ViewModel Extension (`viewmodel/useHistory.ts`)

Add state and derived memoized computations to `useHistory`:

1. **State:**
   - `isJourneyVisible`: boolean (defaults to `true`; optionally persisted via `@aureskin_history_journey_visible`).
   - `journeyTimeRange`: `JourneyTimeRange` (defaults to `'month'`).
   - `journeyCustomRange`: `CustomDateRange` (`{ startDate: null, endDate: null }`).
   - `selectedGraphPointId`: `string | null` (for highlighted touch tooltip).

2. **Derived Computations:**
   - `journeyPoints`:
     - Filters the raw scan `entries` based on `journeyTimeRange`:
       - `'week'`: Scans within the last 7 days (`Date.now() - 7 * 86400000`)
       - `'month'`: Scans within the last 30 days (`Date.now() - 30 * 86400000`)
       - `'year'`: Scans within the last 365 days (`Date.now() - 365 * 86400000`)
       - `'custom'`: Scans where `created_at.slice(0, 10)` falls between `startDate` and `endDate`
     - **Sorts chronologically ascending** (oldest first $\rightarrow$ newest last) so the linear graph renders from left to right.
     - Maps to `JourneyScanPoint` objects with formatted dates (e.g., `"Oct 6"`, `"Oct 12"`, `"Oct 18"`).
   - `latestJourneyScan`: The last item in `journeyPoints` (the most recent scan within the filtered period).
   - `latestJourneyTier`: Derived from `getHealthScoreTier(latestJourneyScan.healthScore)`.

3. **Exposed Actions:**
   - `toggleJourneyVisibility(visible?: boolean)`
   - `setJourneyTimeRange(range: JourneyTimeRange)`
   - `setJourneyCustomRange(range: CustomDateRange)`
   - `setSelectedGraphPointId(id: string | null)`

---

### 5.3 View Components Breakdown

#### A. `SkinHealthJourneyCard.tsx`
- **Location:** `frontend/src/features/history/view/components/SkinHealthJourneyCard.tsx`
- **Props Interface:**
  ```typescript
  export interface SkinHealthJourneyCardProps {
    isToggledOn: boolean;
    onToggle: (value: boolean) => void;
    timeRange: JourneyTimeRange;
    onSelectRange: (range: JourneyTimeRange) => void;
    customRange: CustomDateRange;
    onSelectCustomRange: (range: CustomDateRange) => void;
    points: JourneyScanPoint[];
    latestScan: JourneyScanPoint | null;
    selectedPointId: string | null;
    onSelectPoint: (id: string | null) => void;
    isLoading?: boolean;
  }
  ```
- **States:**
  - **Toggled OFF:** Collapses to a compact banner containing only the title `"Skin Health Journey"` and the `Switch` component. Takes only ~52px of height, allowing more past scan cards to be visible immediately.
  - **Toggled ON:** Expands with full controls, badges, and responsive SVG graph.
  - **Zero / Empty Scans in Range:** Displays range button and status, but inside the graph canvas shows an empty dashed baseline with message: *"No scans recorded in this period. Tap to adjust filter."*
  - **Populated Scans in Range:** Renders the full `JourneyLinearGraph`.

#### B. `JourneyLinearGraph.tsx`
- **Location:** `frontend/src/features/history/view/components/JourneyLinearGraph.tsx`
- **Architecture:** Pure `react-native-svg` line chart without external chart library dependencies.
- **Visual Features:**
  - **Dimensions:** Responsive `onLayout` width (default ~320px–360px), fixed height 140px.
  - **Padding:** Left 42px (for Y-axis text), Right 20px, Top 24px (for high score dots), Bottom 36px (for dates & axis title).
  - **Y-Axis Elements:**
    - Vertical line: `Line` from `(padLeft, padTop)` to `(padLeft, height - padBottom)` with `stroke={theme.colors.border}`.
    - Y-Axis Title: `SvgText` displaying `"Health Score"` (`fontSize={10}`, `fontWeight="600"`, `fill={theme.colors.text}`).
    - Y-Axis Percentage Ticks: Small text markers at 0%, 50%, and 100% (or min/max score steps).
  - **X-Axis Elements:**
    - Horizontal line: `Line` from `(padLeft, height - padBottom)` to `(width - padRight, height - padBottom)` with `stroke={theme.colors.border}`.
    - X-Axis Title: `SvgText` displaying `"Dates"` centered horizontally at the bottom (`fontSize={10}`, `fontWeight="600"`, `fill={theme.colors.text}`).
    - Specific Date Labels: Formatted short dates (`SvgText`) positioned directly under each corresponding scan point.
  - **Data Trajectory Line & Points:**
    - `Polyline` or `Path` connecting points `(x_i, y_i)` with `stroke={theme.colors.primary}` (`#6B7B4C`), `strokeWidth={2.5}`, `strokeLinecap="round"`.
    - `Circle` marker per point with `r={4.5}`, `fill={theme.colors.primary}`, `stroke={theme.colors.card}`, `strokeWidth={2}`.
    - Active Point Highlight: If tapped, circle enlarges to `r={6}` with subtle score callout pill above it.

#### C. `PopUpJourneyRangeModal.tsx`
- **Location:** `frontend/src/features/history/view/components/PopUpJourneyRangeModal.tsx`
- **Functionality:** Bottom sheet dialog (or dropdown modal) offering 4 selectable ranges:
  - `Week (Past 7 Days)`
  - `Month (Past 30 Days)`
  - `Year (Past 365 Days)`
  - `Specific Range (Custom Dates...)` $\rightarrow$ launches AureSkin's `CalendarPickerModal` for Start Date & End Date selection.

---

### 5.4 Container Integration (`s1_HistoryList.tsx`)

In `s1_HistoryList.tsx`, insert `SkinHealthJourneyCard` into the `ListHeaderComponent` of `FlatList`:

```tsx
<FlatList
  data={props.filteredEntries}
  keyExtractor={(item) => item.id}
  renderItem={renderItem}
  ListHeaderComponent={
    <View className="mb-2">
      <SkinHealthJourneyCard
        isToggledOn={props.isJourneyVisible}
        onToggle={props.onToggleJourney}
        timeRange={props.journeyTimeRange}
        onSelectRange={props.onSelectJourneyRange}
        customRange={props.journeyCustomRange}
        onSelectCustomRange={props.onSelectJourneyCustomRange}
        points={props.journeyPoints}
        latestScan={props.latestJourneyScan}
        selectedPointId={props.selectedPointId}
        onSelectPoint={props.onSelectPoint}
        isLoading={props.isLoading}
      />
    </View>
  }
  // ... other FlatList props
/>
```

---

## 6. Screen State Matrix

| State | SkinHealthJourneyCard Behavior | History List Below |
|---|---|---|
| **Loading** | Shows a card skeleton with animated shimmer lines for the graph and placeholder badge. | Shows `HistorySkeleton` list. |
| **Toggled OFF** | Renders collapsed header only: `"Skin Health Journey"` + Switch toggle (52px). | Renders normal scan list below without obstruction. |
| **Empty History (Zero Scans)** | Renders card with message *"No scans completed yet"* and prompt to run first scan. | Shows empty state with *"Start your first scan"* button. |
| **Filtered Range Empty** | Shows range button ("Month"), but graph displays dashed axis and *"No scans recorded in this period"*. | Displays matching filtered list or empty notice. |
| **Single Scan in Range** | Renders solitary dot with centered date label, latest badge, and score indicator. | Displays single scan item. |
| **Multiple Scans in Range** | Renders full multi-point linear SVG trajectory connecting all scans chronologically from past to present. | Displays scrollable list of scan records. |

---

## 7. Step-by-Step Implementation Workflow

```mermaid
flowchart TD
    A["1. Extend Model & Types<br/>Add JourneyTimeRange & JourneyScanPoint in history_types.ts"] --> B["2. Extend ViewModel<br/>Add filter logic & chronological sorting in useHistory.ts"]
    B --> C["3. Create PopUpJourneyRangeModal<br/>Provide Week/Month/Year/Custom range selector with CalendarPickerModal"]
    C --> D["4. Create JourneyLinearGraph<br/>Build responsive SVG linear chart with react-native-svg"]
    D --> E["5. Create SkinHealthJourneyCard<br/>Assemble toggle header, badges, range button, and graph canvas"]
    E --> F["6. Integrate in s1_HistoryList<br/>Mount card in FlatList ListHeaderComponent"]
    F --> G["7. TypeScript & Style Verification<br/>cd frontend; npx tsc --noEmit"]
```

---

## 8. User Review Checkpoint

> [!IMPORTANT]
> **STOP HERE FOR USER REVIEW.**
> Please review the architecture, component breakdown, design tokens, and user flow. Once approved, implementation will proceed in the dependency order specified above.

