# UI Notes

## Primary Screens
- **Home / Chama List**: Card grid displaying each chama with name, member count, total contributions, and outstanding loans. Includes a prominent "Create New Chama" button that opens an overlay form.
- **Chama Dashboard**: When a chama is selected, the main panel switches to show summary metrics followed by tabbed sections for Members, Contributions, Loans, and Reports. A back button returns to the chama list on small screens.

## Navigation Flow
1. Landing view loads chama cards from `localStorage`.
2. Clicking a card sets the active chama in state and renders the dashboard.
3. Tabs inside the dashboard are handled in-page (no routing) via CSS classes to show/hide sections.
4. Export/Import controls live in the header for quick access regardless of the current tab.

## Layout Guidelines
- Mobile-first column layout with stacked cards; desktop uses a max-width container and CSS grid/flex for two-column sections when space allows.
- Forms place labels above inputs to support small screens and touch targets.
- Buttons share a consistent accent color (emerald/green) with hover + disabled states.

## Feedback & Validation
- Inline error text beneath inputs for required fields.
- Non-blocking toast/alert area near the bottom to surface success or warning messages (e.g., member delete confirmation).
- Empty states use friendly copy like "No contributions yet" instead of blank tables.

## Future UI Ideas
- Collapsible sidebar navigation once more modules exist.
- Dark mode toggle remembering preference in `localStorage`.
- Visual charts for contribution trends using pure CSS bars or lightweight SVG.
- Quick filters/search for members and transactions.
