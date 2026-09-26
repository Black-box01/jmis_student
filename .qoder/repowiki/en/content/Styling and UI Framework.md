# Styling and UI Framework

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [layout.jsx](file://app/layout.jsx)
- [AdminPages.css](file://src/styles/AdminPages.css)
- [PortalShell.css](file://src/styles/PortalShell.css)
- [Chat.css](file://src/styles/Chat.css)
- [ResultCardComponent.css](file://src/styles/ResultCardComponent.css)
- [StudentShell.jsx](file://src/components/StudentShell.jsx)
- [Chat.jsx](file://src/components/Chat.jsx)
- [StudentChat.jsx](file://src/components/StudentChat.jsx)
- [ResultCardComponent.tsx](file://src/pages_components/ResultCardComponent.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This document explains the styling architecture and UI framework integration for the student portal. It covers Bootstrap 5.3.8 integration, custom design tokens and overrides, responsive breakpoints, component theming (including dark mode), CSS organization by area (AdminPages, PortalShell, Chat, ResultCardComponent), accessibility considerations, typography standards, color schemes, and guidelines for adding new styles while maintaining consistency and performance.

## Project Structure
The application uses Next.js with a global root layout that imports shared CSS and Bootstrap. Feature-specific styles are organized into modular files under src/styles:
- AdminPages.css: Shared design system for admin-like pages (cards, forms, tables, badges, modals, buttons).
- PortalShell.css: Shell chrome for the student portal (login, sidebar, topbar, utilities).
- Chat.css: Messaging UI shell, conversation list, thread, composer, and modal.
- ResultCardComponent.css: Print-friendly report card layout and tables.

Bootstrap is imported at the root level to provide base components and utilities. The student shell component composes the sidebar and content area using PortalShell classes and reuses AdminPages tokens for consistent UI elements.

```mermaid
graph TB
A["Root Layout<br/>app/layout.jsx"] --> B["Bootstrap CSS"]
A --> C["AdminPages.css"]
A --> D["PortalShell.css"]
E["StudentShell.jsx"] --> C
E --> D
F["Chat.jsx"] --> C
F --> G["Chat.css"]
H["ResultCardComponent.tsx"] --> I["ResultCardComponent.css"]
```

**Diagram sources**
- [layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [StudentShell.jsx:26-27](file://src/components/StudentShell.jsx#L26-L27)
- [Chat.jsx:171-181](file://src/components/Chat.jsx#L171-L181)
- [ResultCardComponent.tsx:1-4](file://src/pages_components/ResultCardComponent.tsx#L1-L4)

**Section sources**
- [layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [package.json:11-19](file://package.json#L11-L19)

## Core Components
- Bootstrap 5.3.8: Imported globally via root layout; provides grid, utilities, and base components.
- React Bootstrap: Available as a dependency but not directly used in the analyzed files; styling relies on custom CSS and Bootstrap utilities.
- Design tokens and variables:
  - AdminPages defines semantic variables such as --text-primary, --text-secondary, --card-bg, --card-border, and uses green gradient identity across components.
  - PortalShell defines --staff-green and --staff-green-light for branding.
- Dark mode: Consistent support via html[data-theme="dark"] selectors across AdminPages, PortalShell, and Chat.

Key responsibilities:
- AdminPages.css: Provides reusable UI primitives (page shell, cards, forms, tables, badges, modals, buttons) with consistent spacing, gradients, and focus states.
- PortalShell.css: Implements login screens, sidebar navigation, topbar, and responsive collapse behavior.
- Chat.css: Implements chat shell, conversation list, message bubbles, composer, and contact picker modal with mobile-first single-pane behavior.
- ResultCardComponent.css: Defines compact tables, result sections, traits/skills sections, and print media rules.

**Section sources**
- [AdminPages.css:10-18](file://src/styles/AdminPages.css#L10-L18)
- [AdminPages.css:192-249](file://src/styles/AdminPages.css#L192-L249)
- [AdminPages.css:251-331](file://src/styles/AdminPages.css#L251-L331)
- [AdminPages.css:373-427](file://src/styles/AdminPages.css#L373-L427)
- [AdminPages.css:589-687](file://src/styles/AdminPages.css#L589-L687)
- [PortalShell.css:3-6](file://src/styles/PortalShell.css#L3-L6)
- [PortalShell.css:24-111](file://src/styles/PortalShell.css#L24-L111)
- [PortalShell.css:115-233](file://src/styles/PortalShell.css#L115-L233)
- [Chat.css:7-15](file://src/styles/Chat.css#L7-L15)
- [Chat.css:18-59](file://src/styles/Chat.css#L18-L59)
- [Chat.css:61-136](file://src/styles/Chat.css#L61-L136)
- [Chat.css:138-153](file://src/styles/Chat.css#L138-L153)
- [ResultCardComponent.css:6-12](file://src/styles/ResultCardComponent.css#L6-L12)
- [ResultCardComponent.css:90-152](file://src/styles/ResultCardComponent.css#L90-L152)
- [ResultCardComponent.css:228-288](file://src/styles/ResultCardComponent.css#L228-L288)
- [ResultCardComponent.css:324-390](file://src/styles/ResultCardComponent.css#L324-L390)

## Architecture Overview
The styling architecture follows a layered approach:
- Global layer: Bootstrap base + React Toastify CSS.
- Shared design system: AdminPages.css establishes tokens, components, and dark-mode overrides.
- Shell layer: PortalShell.css adds portal chrome and responsive sidebar behavior.
- Feature layers: Chat.css and ResultCardComponent.css encapsulate feature-specific UIs.

```mermaid
graph LR
subgraph "Global"
BS["Bootstrap 5.3.8"]
RTF["React Toastify CSS"]
end
subgraph "Shared Design System"
AP["AdminPages.css"]
end
subgraph "Shell"
PS["PortalShell.css"]
end
subgraph "Features"
CHAT["Chat.css"]
RC["ResultCardComponent.css"]
end
BS --> AP
BS --> PS
BS --> CHAT
BS --> RC
AP --> PS
AP --> CHAT
AP --> RC
```

**Diagram sources**
- [layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [AdminPages.css:10-18](file://src/styles/AdminPages.css#L10-L18)
- [PortalShell.css:115-233](file://src/styles/PortalShell.css#L115-L233)
- [Chat.css:7-15](file://src/styles/Chat.css#L7-L15)
- [ResultCardComponent.css:6-12](file://src/styles/ResultCardComponent.css#L6-L12)

## Detailed Component Analysis

### Bootstrap Integration and Custom Overrides
- Bootstrap import occurs in the root layout, ensuring global availability for grid and utilities.
- Custom classes extend Bootstrap with brand-aligned gradients, rounded corners, and consistent spacing.
- Form controls inherit from .ap-input and integrate with Bootstrap form-control where needed.
- Buttons use .ap-btn variants (primary, soft, ghost) with consistent hover and disabled states.

Responsive strategy:
- Mobile-first patterns in Chat.css switch to single-pane view below 760px.
- AdminPages collapses form grids to single column below 900px.
- PortalShell collapses sidebar to icon-only below 800px.

Dark mode:
- Consistent overrides via html[data-theme="dark"] ensure readable contrast across components.

**Section sources**
- [layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [AdminPages.css:251-331](file://src/styles/AdminPages.css#L251-L331)
- [AdminPages.css:105-190](file://src/styles/AdminPages.css#L105-L190)
- [Chat.css:168-176](file://src/styles/Chat.css#L168-L176)
- [PortalShell.css:227-233](file://src/styles/PortalShell.css#L227-L233)
- [AdminPages.css:725-800](file://src/styles/AdminPages.css#L725-L800)
- [PortalShell.css:235-241](file://src/styles/PortalShell.css#L235-L241)
- [Chat.css:155-166](file://src/styles/Chat.css#L155-L166)

### AdminPages Design System
- Tokens: Uses CSS variables for text and card colors to support light/dark themes.
- Page shell: .ap-page centers content and sets padding; .ap-head organizes title and actions.
- Cards: .ap-card and .ap-card-head provide consistent containers with subtle gradients and borders.
- Forms: .ap-form-grid supports two/three columns and collapses on smaller screens; .ap-field and .ap-label standardize inputs.
- Tables: .ap-table has themed headers and hover rows; integrates with Bootstrap form-control inside cells.
- Badges: Semantic color variants for status indicators.
- Modals: .ap-modal-content, .ap-modal-head, .ap-modal-body, .ap-modal-foot define branded modal structure.
- Utilities: .ap-spinner, .ap-empty, .ap-denied, .ap-hint, .ap-divider, .ap-money.

Accessibility:
- Focus-visible outlines on inputs for keyboard navigation.
- High-contrast badges and table headers.
- Proper use of semantic headings within page shells.

**Section sources**
- [AdminPages.css:10-18](file://src/styles/AdminPages.css#L10-L18)
- [AdminPages.css:18-65](file://src/styles/AdminPages.css#L18-L65)
- [AdminPages.css:192-249](file://src/styles/AdminPages.css#L192-L249)
- [AdminPages.css:251-331](file://src/styles/AdminPages.css#L251-L331)
- [AdminPages.css:373-427](file://src/styles/AdminPages.css#L373-L427)
- [AdminPages.css:429-464](file://src/styles/AdminPages.css#L429-L464)
- [AdminPages.css:589-687](file://src/styles/AdminPages.css#L589-L687)
- [AdminPages.css:705-723](file://src/styles/AdminPages.css#L705-L723)

### PortalShell Chrome and Navigation
- Login screen: Centered card with brand gradient background and submit button.
- Shell layout: Sticky sidebar with collapsible state; topbar displays user info and quick links.
- Responsive: Sidebar collapses to icons on small screens; content padding adjusts.
- Utilities: pad, stat-big, class-card, scope-note for common patterns.

Accessibility:
- Keyboard-navigable nav items with clear active states.
- Sufficient color contrast for sidebar and topbar.

**Section sources**
- [PortalShell.css:24-111](file://src/styles/PortalShell.css#L24-L111)
- [PortalShell.css:115-233](file://src/styles/PortalShell.css#L115-L233)
- [PortalShell.css:242-250](file://src/styles/PortalShell.css#L242-L250)

### Chat UI
- Shell: Two-pane layout (conversation list and thread) with sticky header and scrollable message area.
- Conversation list: Searchable list with active state and badges indicating admin vs teacher.
- Thread: Message bubbles with own/incoming distinction, reply quotes, attachments, and action overlays.
- Composer: Auto-growing textarea, attachment chip, send button with disabled state.
- Modal: Contact picker with search and loading states.
- Responsive: On narrow screens, switches to single pane; back button appears to return to list.

Accessibility:
- Clear labels and placeholders for inputs.
- Visible focus states on interactive elements.
- Descriptive aria attributes can be added to icons and buttons for screen readers.

**Section sources**
- [Chat.css:7-15](file://src/styles/Chat.css#L7-L15)
- [Chat.css:18-59](file://src/styles/Chat.css#L18-L59)
- [Chat.css:61-136](file://src/styles/Chat.css#L61-L136)
- [Chat.css:138-153](file://src/styles/Chat.css#L138-L153)
- [Chat.jsx:171-181](file://src/components/Chat.jsx#L171-L181)
- [Chat.jsx:210-301](file://src/components/Chat.jsx#L210-L301)
- [Chat.jsx:304-324](file://src/components/Chat.jsx#L304-L324)

### Result Card Component
- Layout: Compact sections with tables for student info, academic results, traits, and skills.
- Tables: Styled headers, alternating row colors, and conditional score/grade classes.
- Print styles: Ensures visibility, correct sizing, and color preservation when printing.
- Responsiveness: Adjusts font sizes and line heights for small screens.

Accessibility:
- Use of semantic tables and headings improves readability for assistive technologies.
- Print styles maintain legibility and contrast.

**Section sources**
- [ResultCardComponent.css:6-12](file://src/styles/ResultCardComponent.css#L6-L12)
- [ResultCardComponent.css:90-152](file://src/styles/ResultCardComponent.css#L90-L152)
- [ResultCardComponent.css:228-288](file://src/styles/ResultCardComponent.css#L228-L288)
- [ResultCardComponent.css:324-390](file://src/styles/ResultCardComponent.css#L324-L390)
- [ResultCardComponent.tsx:1-4](file://src/pages_components/ResultCardComponent.tsx#L1-L4)

## Dependency Analysis
- Root layout imports Bootstrap and shared CSS, making them available app-wide.
- StudentShell composes the portal shell and includes both AdminPages and PortalShell styles.
- Chat component includes AdminPages and Chat styles; StudentChat wires up data and context.
- ResultCardComponent includes its own stylesheet and Bootstrap utilities.

```mermaid
graph TD
L["layout.jsx"] --> |imports| B["bootstrap.min.css"]
L --> |imports| AP["AdminPages.css"]
L --> |imports| PS["PortalShell.css"]
SS["StudentShell.jsx"] --> |imports| AP
SS --> |imports| PS
CH["Chat.jsx"] --> |imports| AP
CH --> |imports| CC["Chat.css"]
SC["StudentChat.jsx"] --> |imports| CC
RC["ResultCardComponent.tsx"] --> |imports| RCC["ResultCardComponent.css"]
```

**Diagram sources**
- [layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [StudentShell.jsx:26-27](file://src/components/StudentShell.jsx#L26-L27)
- [Chat.jsx:171-181](file://src/components/Chat.jsx#L171-L181)
- [StudentChat.jsx:7](file://src/components/StudentChat.jsx#L7)
- [ResultCardComponent.tsx:1-4](file://src/pages_components/ResultCardComponent.tsx#L1-L4)

**Section sources**
- [layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [StudentShell.jsx:26-27](file://src/components/StudentShell.jsx#L26-L27)
- [Chat.jsx:171-181](file://src/components/Chat.jsx#L171-L181)
- [StudentChat.jsx:7](file://src/components/StudentChat.jsx#L7)
- [ResultCardComponent.tsx:1-4](file://src/pages_components/ResultCardComponent.tsx#L1-L4)

## Performance Considerations
- Minimize CSS duplication: Reuse AdminPages tokens and classes instead of defining new ones per feature.
- Prefer utility classes from Bootstrap for simple layouts to reduce custom CSS.
- Defer non-critical styles: Ensure critical shell styles load early; feature styles can be co-located with components.
- Avoid heavy animations: Keep transitions subtle and short to maintain responsiveness.
- Optimize images and attachments: Enforce size limits in chat uploads to prevent large payloads.
- Use print media queries judiciously to avoid unnecessary recalculations during print.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Inconsistent dark mode: Verify html[data-theme="dark"] overrides are applied and not overridden by inline styles. Check AdminPages, PortalShell, and Chat dark-mode blocks.
- Form input focus ring missing: Ensure .ap-input:focus and :focus-visible rules are present and not blocked by other styles.
- Sidebar not collapsing: Confirm .staff-shell.collapsed class toggling and media query thresholds in PortalShell.
- Chat single-pane not switching: Ensure .chat-shell.thread-open class is applied on mobile and .chat-back visibility is handled.
- Print output incorrect: Validate print media rules in ResultCardComponent.css and ensure container visibility toggles are applied.

**Section sources**
- [AdminPages.css:725-800](file://src/styles/AdminPages.css#L725-L800)
- [PortalShell.css:227-233](file://src/styles/PortalShell.css#L227-L233)
- [Chat.css:168-176](file://src/styles/Chat.css#L168-L176)
- [ResultCardComponent.css:324-390](file://src/styles/ResultCardComponent.css#L324-L390)

## Conclusion
The styling architecture combines Bootstrap 5.3.8 with a cohesive custom design system centered around AdminPages.css. PortalShell provides consistent shell chrome, while Chat and ResultCardComponent encapsulate feature-specific UIs. The system emphasizes responsive, mobile-first design, accessible interactions, and robust dark mode support. Following the outlined guidelines ensures consistency, maintainability, and performance across the application.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Adding New Styles: Guidelines
- Use AdminPages tokens and classes for consistency (e.g., .ap-card, .ap-input, .ap-btn).
- Place feature-specific styles in dedicated files under src/styles.
- Follow naming conventions: prefix with feature or area (e.g., chat-, ap-).
- Implement responsive changes with media queries aligned to existing breakpoints (e.g., 760px, 800px, 900px).
- Support dark mode by adding html[data-theme="dark"] overrides where necessary.
- Keep animations minimal and performant; prefer transforms and opacity.

**Section sources**
- [AdminPages.css:10-18](file://src/styles/AdminPages.css#L10-L18)
- [AdminPages.css:192-249](file://src/styles/AdminPages.css#L192-L249)
- [Chat.css:168-176](file://src/styles/Chat.css#L168-L176)
- [PortalShell.css:227-233](file://src/styles/PortalShell.css#L227-L233)

### Accessibility Checklist
- Ensure all interactive elements have visible focus states.
- Provide descriptive labels for inputs and buttons.
- Maintain sufficient color contrast in both light and dark modes.
- Use semantic HTML structures (headings, lists, tables) for better screen reader support.
- Test keyboard navigation across components.

**Section sources**
- [AdminPages.css:293-318](file://src/styles/AdminPages.css#L293-L318)
- [Chat.css:110-136](file://src/styles/Chat.css#L110-L136)
- [PortalShell.css:164-184](file://src/styles/PortalShell.css#L164-L184)

### Color Scheme and Typography Standards
- Primary brand colors: Green gradient identity defined in AdminPages and PortalShell.
- Text colors: Use CSS variables for primary and secondary text to support theme switching.
- Typography: Consistent font sizes and weights across components; emphasis through weight and color rather than excessive decoration.
- Gradients: Used sparingly for headers, buttons, and badges to create visual hierarchy.

**Section sources**
- [AdminPages.css:142-160](file://src/styles/AdminPages.css#L142-L160)
- [AdminPages.css:386-397](file://src/styles/AdminPages.css#L386-L397)
- [PortalShell.css:3-6](file://src/styles/PortalShell.css#L3-L6)
- [PortalShell.css:24-31](file://src/styles/PortalShell.css#L24-L31)