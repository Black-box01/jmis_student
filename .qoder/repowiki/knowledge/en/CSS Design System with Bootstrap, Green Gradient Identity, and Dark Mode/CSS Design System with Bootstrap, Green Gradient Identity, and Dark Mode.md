---
kind: frontend_style
name: CSS Design System with Bootstrap, Green Gradient Identity, and Dark Mode
category: frontend_style
scope:
    - '**'
source_files:
    - package.json
    - app/layout.jsx
    - src/styles/AdminPages.css
    - src/styles/PortalShell.css
    - src/styles/Chat.css
    - src/styles/ResultCardComponent.css
    - src/components/StudentShell.jsx
    - src/components/Chat.jsx
    - src/components/StudentLogin.jsx
---

## What system/approach is used

The student portal uses a hybrid styling approach built on top of Bootstrap 5.3 (imported globally in app/layout.jsx and locally in ResultCardComponent.tsx) combined with a custom CSS design system defined under src/styles/. There is no CSS-in-JS library, Tailwind, or Sass; all custom styles are plain .css files imported directly by components.

The visual identity is driven by a green gradient palette (#1e5128 to #4e9f38) used for buttons, headers, sidebars, and accents across the app. A secondary blue (#1c5eb8 to #2d89ef) and amber (#b06e00 to #e0a800) accent are also available via modifier classes. The project ships with react-icons for all icons and react-toastify for notifications.

## Key files and packages

- package.json declares bootstrap, react-bootstrap, react-icons, react-toastify as runtime dependencies.
- app/layout.jsx imports bootstrap/dist/css/bootstrap.min.css at the root so Bootstrap utilities are available app-wide.
- src/styles/AdminPages.css is the central design-system stylesheet defining the shared ap-* class vocabulary (ap-page, ap-head, ap-title, ap-btn, ap-card, ap-input, ap-table, ap-badge, ap-modal-content, etc.) plus dark-mode overrides.
- src/styles/PortalShell.css defines the shell layout classes (staff-shell, staff-side, staff-topbar, staff-boot, staff-login-card, staff-navitem) and the --staff-green / --staff-green-light CSS variables.
- src/styles/Chat.css covers chat-specific UI (conversation list, message bubbles, composer) that reuses ap-* tokens and the same dark-mode strategy.
- src/styles/ResultCardComponent.css is standalone print-oriented result card styles using its own class names rather than the shared system.
- src/components/StudentShell.jsx imports both AdminPages.css and PortalShell.css, wires up the sidebar navigation, and renders the shell layout every student page wraps around.
- src/components/Chat.jsx, src/components/StudentLogin.jsx, src/pages_components/*.jsx consume the ap-* design tokens throughout the UI.

## Architecture and conventions

1. Shared token layer via CSS variables. AdminPages.css exposes --text-primary, --text-secondary, --card-bg, --card-border, and --muted variables. All ap-* components read from these variables so they adapt automatically when the theme changes.

2. BEM-like naming with a single prefix per subsystem. ap-* is for shared admin/dashboard primitives; staff-* is for shell chrome (sidebar, login, boot screen, topbar); chat-* is for the chat feature; enq-* is for enquiries page extras; component-scoped names like result-card-container, compact-table, redesigned-table live only in their respective CSS files.

3. Dark mode via html[data-theme="dark"] selectors. Every major stylesheet ends with a block of html[data-theme="dark"] .ap-* overrides that swap backgrounds to dark grays (#151a24, #1a1f2b, #2a2f3a) and text to light colors (#e5e7eb, #e6edf3). This is the sole mechanism for theming.

4. Responsive strategy is CSS-only media queries. Breakpoints appear at max-width: 800px (shell collapses sidebar), 760px (chat switches to single-pane), 768px/480px (result card tables), and 900px (form grids collapse to one column).

5. Print support is component-local. ResultCardComponent.css includes an extensive @media print block that hides everything except the result container, forces borders black, and preserves color adjustments — separate from the interactive dashboard styles.

6. Components import only the CSS they need. StudentShell.jsx imports both AdminPages.css and PortalShell.css; other pages import whichever subset applies. There is no global style registry.

## Conventions and constraints observed

- Use the ap-* vocabulary for any new dashboard/admin-style UI element (buttons, inputs, cards, tables, badges, pills, modals, toolbars, stat boxes). New ad-hoc classes should follow the same ap- prefix pattern to stay consistent.
- Never hard-code brand colors inline; use the green/blue/amber gradients already defined in AdminPages.css or the --staff-green* variables in PortalShell.css.
- Always provide a dark-mode variant for any new CSS rule by adding a matching html[data-theme="dark"] override — existing styles consistently do this, indicating it is an enforced convention.
- Rely on Bootstrap for utility classes (e.g., mb-3, text-center) while reserving custom CSS for layout shells, branding, and complex components.
- Keep feature-specific CSS co-located with the feature (Chat.css for chat, ResultCardComponent.css for the report card) rather than appending to the shared files.
- Use React Icons from react-icons/ri for all iconography; no SVGs or icon fonts are embedded in the codebase.
- Toast notifications go through react-toastify (toast.error(...)) rather than custom alert UIs.