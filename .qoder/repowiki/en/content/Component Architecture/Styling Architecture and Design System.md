# Styling Architecture and Design System

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [next.config.mjs](file://next.config.mjs)
- [app/layout.jsx](file://app/layout.jsx)
- [app/(student)/layout.js](file://app/(student)/layout.js)
- [src/components/StudentShell.jsx](file://src/components/StudentShell.jsx)
- [src/styles/AdminPages.css](file://src/styles/AdminPages.css)
- [src/styles/PortalShell.css](file://src/styles/PortalShell.css)
- [src/styles/Chat.css](file://src/styles/Chat.css)
- [src/styles/ResultCardComponent.css](file://src/styles/ResultCardComponent.css)
- [src/pages_components/StudentHome.jsx](file://src/pages_components/StudentHome.jsx)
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
This document explains the styling architecture and design system for the student portal. It covers Bootstrap 5 integration, custom CSS module organization, responsive design patterns, color schemes, typography standards, spacing conventions, component-specific styles, mobile-first approach, breakpoint management, cross-browser compatibility strategies, theme customization with CSS variables, style inheritance, guidelines for adding new styles, accessibility considerations, dark mode support, and print stylesheet management.

## Project Structure
The project uses Next.js App Router with a global root layout that imports shared styles and third-party CSS. Custom styles are organized under src/styles as feature-scoped modules:
- AdminPages.css: Shared design tokens and reusable UI components (cards, buttons, tables, badges, modals).
- PortalShell.css: Shell layout for sidebar navigation and login screens; defines brand colors and shell utilities.
- Chat.css: Chat UI with conversation list, thread view, composer, and modal.
- ResultCardComponent.css: Print-friendly result card with compact tables and print media rules.

Bootstrap 5 is imported globally to provide grid, utilities, and base form controls. React Toastify CSS is also included at the root level.

```mermaid
graph TB
A["Root Layout<br/>app/layout.jsx"] --> B["Bootstrap CSS"]
A --> C["React Toastify CSS"]
A --> D["AdminPages.css"]
A --> E["PortalShell.css"]
F["StudentShell.jsx"] --> D
F --> E
G["Student pages<br/>e.g., StudentHome.jsx"] --> D
H["Chat page"] --> I["Chat.css"]
J["Result Card"] --> K["ResultCardComponent.css"]
```

**Diagram sources**
- [app/layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [src/components/StudentShell.jsx:26-27](file://src/components/StudentShell.jsx#L26-L27)
- [src/pages_components/StudentHome.jsx:19](file://src/pages_components/StudentHome.jsx#L19)

**Section sources**
- [package.json:11-19](file://package.json#L11-L19)
- [next.config.mjs:1-12](file://next.config.mjs#L1-L12)
- [app/layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [src/components/StudentShell.jsx:26-27](file://src/components/StudentShell.jsx#L26-L27)

## Core Components
- Global layout and CSS imports: The root layout imports Bootstrap and shared CSS files once, ensuring consistent theming across all routes.
- Student shell: Provides a collapsible sidebar, topbar, and content area. It reuses design tokens from AdminPages.css and adds shell-specific styles in PortalShell.css.
- Shared UI primitives: Buttons, cards, forms, tables, badges, pills, modals, and utility classes are defined in AdminPages.css and used throughout pages.
- Feature modules: Chat and Result Card have dedicated CSS files scoped to their features.

Key responsibilities:
- AdminPages.css: Centralizes design tokens, component styles, and dark mode overrides.
- PortalShell.css: Defines shell layout, sidebar behavior, login screen, and brand colors.
- Chat.css: Implements chat shell, conversation list, thread, composer, and modal with responsive single-pane behavior on small screens.
- ResultCardComponent.css: Styles result tables and includes print media rules for printable output.

**Section sources**
- [app/layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [src/components/StudentShell.jsx:48-192](file://src/components/StudentShell.jsx#L48-L192)
- [src/styles/AdminPages.css:10-812](file://src/styles/AdminPages.css#L10-L812)
- [src/styles/PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)
- [src/styles/Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [src/styles/ResultCardComponent.css:1-390](file://src/styles/ResultCardComponent.css#L1-L390)

## Architecture Overview
The styling architecture follows a layered approach:
- Base layer: Bootstrap 5 provides grid and utilities.
- Theme layer: CSS variables define colors, backgrounds, borders, and text tones. Dark mode is applied via html[data-theme="dark"] selectors.
- Component layer: Reusable components (buttons, cards, tables, badges, modals) are defined in AdminPages.css.
- Shell layer: PortalShell.css defines layout shells and branding.
- Feature layers: Chat.css and ResultCardComponent.css encapsulate feature-specific styles.

```mermaid
graph TB
subgraph "Base"
BS["Bootstrap 5"]
end
subgraph "Theme"
Vars["CSS Variables<br/>--card-bg, --card-border,<br/>--text-primary, --text-secondary"]
Dark["Dark Mode Overrides<br/>html[data-theme='dark']"]
end
subgraph "Components"
AP["AdminPages.css<br/>Buttons, Cards, Forms, Tables, Badges, Modals"]
end
subgraph "Shell"
PS["PortalShell.css<br/>Sidebar, Topbar, Login"]
end
subgraph "Features"
CHAT["Chat.css"]
RC["ResultCardComponent.css"]
end
BS --> Vars
Vars --> AP
Vars --> PS
Vars --> CHAT
Vars --> RC
Dark --> AP
Dark --> PS
Dark --> CHAT
```

**Diagram sources**
- [src/styles/AdminPages.css:10-812](file://src/styles/AdminPages.css#L10-L812)
- [src/styles/PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)
- [src/styles/Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [src/styles/ResultCardComponent.css:1-390](file://src/styles/ResultCardComponent.css#L1-L390)

## Detailed Component Analysis

### Bootstrap 5 Integration Strategy
- Bootstrap CSS is imported once in the root layout to ensure consistent base styles and utilities across the app.
- Utilities like flexbox, spacing, and grid classes are used directly in JSX (e.g., row, col-md-6, d-flex, gap-2).
- Form controls in tables and modals inherit Bootstrap’s base styles but are visually unified by AdminPages.css overrides for border radius, focus states, and colors.

Guidelines:
- Prefer Bootstrap utilities for layout and spacing where appropriate.
- Use AdminPages.css component classes for consistent visual identity.
- Avoid overriding Bootstrap core unless necessary; extend via utility classes or component modifiers.

**Section sources**
- [app/layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [src/pages_components/StudentHome.jsx:64-175](file://src/pages_components/StudentHome.jsx#L64-L175)

### Custom CSS Module Organization
- AdminPages.css centralizes shared design tokens and components. It uses CSS variables for theming and includes dark mode overrides.
- PortalShell.css defines shell layout and brand colors, plus responsive behaviors for sidebar collapse.
- Chat.css encapsulates chat-related UI with responsive single-pane behavior on small screens.
- ResultCardComponent.css focuses on result tables and print styles.

Best practices:
- Keep feature-specific styles in dedicated files to maintain cohesion.
- Use consistent naming conventions (ap-*, staff-*, chat-*) to avoid collisions.
- Leverage CSS variables for colors and backgrounds to enable easy theme changes.

**Section sources**
- [src/styles/AdminPages.css:10-812](file://src/styles/AdminPages.css#L10-L812)
- [src/styles/PortalShell.css:1-250](file://src/styles/PortalShell.css#L1-L250)
- [src/styles/Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [src/styles/ResultCardComponent.css:1-390](file://src/styles/ResultCardComponent.css#L1-L390)

### Responsive Design Patterns and Breakpoints
- Mobile-first approach: Default styles target smaller screens; larger breakpoints enhance layouts.
- Breakpoints observed:
  - 760px: Chat switches to single pane; hides main thread until selected.
  - 800px: Sidebar collapses to icon-only; hides labels and notes.
  - 900px: Form grids stack to single column.
  - 768px/480px: Compact tables adjust font sizes and padding for readability.

Patterns:
- Use CSS media queries to adapt layouts and hide non-essential elements on small screens.
- Ensure interactive elements remain accessible and usable on touch devices.

**Section sources**
- [src/styles/Chat.css:168-177](file://src/styles/Chat.css#L168-L177)
- [src/styles/PortalShell.css:227-233](file://src/styles/PortalShell.css#L227-L233)
- [src/styles/AdminPages.css:262-267](file://src/styles/AdminPages.css#L262-L267)
- [src/styles/ResultCardComponent.css:74-87](file://src/styles/ResultCardComponent.css#L74-L87)

### Color Schemes and Typography Standards
- Brand palette: Green gradient identity using shades from #1e5128 to #4e9f38; complementary blue and amber accents.
- Text hierarchy: Primary and secondary text colors via CSS variables; headings use bold weights and uppercase labels for clarity.
- Consistent spacing: Padding and margins follow a modular scale; cards and inputs use rounded corners for modern aesthetics.

Usage:
- Apply ap-btn variants for primary actions, soft buttons for secondary actions, and ghost buttons for tertiary actions.
- Use ap-card for containers and ap-table for data presentation with consistent header gradients.

**Section sources**
- [src/styles/AdminPages.css:10-190](file://src/styles/AdminPages.css#L10-L190)
- [src/styles/PortalShell.css:3-6](file://src/styles/PortalShell.css#L3-L6)

### Component-Specific Styles
- Buttons: Gradient backgrounds, hover transforms, disabled states, size variants (sm), and soft/ghost modifiers.
- Cards: Rounded containers with subtle shadows, gradient heads, and consistent padding.
- Forms: Inputs with focus rings, placeholder styling, select dropdowns with custom arrow, and textarea resizing.
- Tables: Gradient headers, hover rows, numeric formatting, and responsive scrolling wrappers.
- Badges: Semantic color variants (ok, warn, danger, info, neutral) with light backgrounds and strong contrast.
- Modals: Gradient heads, close button, scrollable body, and footer actions.

Accessibility:
- Focus-visible outlines for keyboard navigation.
- High contrast text and background combinations.
- Semantic HTML structure with proper heading hierarchy.

**Section sources**
- [src/styles/AdminPages.css:105-190](file://src/styles/AdminPages.css#L105-L190)
- [src/styles/AdminPages.css:192-250](file://src/styles/AdminPages.css#L192-L250)
- [src/styles/AdminPages.css:251-331](file://src/styles/AdminPages.css#L251-L331)
- [src/styles/AdminPages.css:373-428](file://src/styles/AdminPages.css#L373-L428)
- [src/styles/AdminPages.css:429-464](file://src/styles/AdminPages.css#L429-L464)
- [src/styles/AdminPages.css:589-703](file://src/styles/AdminPages.css#L589-L703)

### Theme Customization System and CSS Variables
- CSS variables define card backgrounds, borders, and text colors, enabling consistent theming across components.
- Dark mode is implemented via html[data-theme="dark"] selectors that override backgrounds, borders, and text colors for key components.
- Brand variables in PortalShell.css provide green tones for shell elements.

Extensibility:
- Add new variables in :root or within component scopes to introduce new themes.
- Extend dark mode overrides consistently across components to maintain parity.

**Section sources**
- [src/styles/AdminPages.css:10-16](file://src/styles/AdminPages.css#L10-L16)
- [src/styles/AdminPages.css:725-812](file://src/styles/AdminPages.css#L725-L812)
- [src/styles/PortalShell.css:3-6](file://src/styles/PortalShell.css#L3-L6)
- [src/styles/PortalShell.css:235-241](file://src/styles/PortalShell.css#L235-L241)

### Style Inheritance Patterns
- Components inherit base styles from Bootstrap and refine them with AdminPages.css.
- Shell and feature modules reuse shared tokens to maintain consistency.
- Utility classes (e.g., pad, stat-big, ann-row) provide quick styling hooks without duplicating rules.

Guidelines:
- Prefer composition of existing classes over creating new ones.
- Use semantic class names aligned with the established prefixes (ap-*, staff-*, chat-*).

**Section sources**
- [src/styles/AdminPages.css:705-723](file://src/styles/AdminPages.css#L705-L723)
- [src/styles/PortalShell.css:242-250](file://src/styles/PortalShell.css#L242-L250)

### Guidelines for Adding New Styles
- Place shared UI components in AdminPages.css; keep feature-specific styles in their respective files.
- Follow naming conventions and reuse existing variables and utilities.
- Ensure responsive behavior is considered early; test at common breakpoints.
- Maintain accessibility: include focus states, sufficient contrast, and semantic markup.

**Section sources**
- [src/styles/AdminPages.css:10-812](file://src/styles/AdminPages.css#L10-L812)
- [src/styles/Chat.css:1-177](file://src/styles/Chat.css#L1-L177)
- [src/styles/ResultCardComponent.css:1-390](file://src/styles/ResultCardComponent.css#L1-L390)

### Accessibility Considerations
- Keyboard navigation: Focus-visible outlines on inputs and buttons.
- Contrast: Strong contrast between text and backgrounds; semantic color usage for status indicators.
- Screen readers: Proper alt attributes for images and meaningful labels for interactive elements.

**Section sources**
- [src/styles/AdminPages.css:304-309](file://src/styles/AdminPages.css#L304-L309)
- [src/pages_components/StudentHome.jsx:68-72](file://src/pages_components/StudentHome.jsx#L68-L72)

### Dark Mode Support
- Implemented via html[data-theme="dark"] selectors that override backgrounds, borders, and text colors.
- Consistent application across AdminPages, PortalShell, and Chat modules ensures uniform appearance.

Operational note:
- Ensure the application toggles the data-theme attribute on the html element when switching modes.

**Section sources**
- [src/styles/AdminPages.css:725-812](file://src/styles/AdminPages.css#L725-L812)
- [src/styles/PortalShell.css:235-241](file://src/styles/PortalShell.css#L235-L241)
- [src/styles/Chat.css:155-167](file://src/styles/Chat.css#L155-L167)

### Print Stylesheet Management
- ResultCardComponent.css includes @media print rules to optimize printing:
  - Hide non-essential UI and show only relevant containers.
  - Adjust font sizes and line heights for readability.
  - Preserve colors and borders for tables and scores.
  - Hide print buttons and truncate long text with ellipsis.

Recommendations:
- Keep print styles scoped to components that require printable output.
- Test print output across browsers to ensure consistent rendering.

**Section sources**
- [src/styles/ResultCardComponent.css:324-390](file://src/styles/ResultCardComponent.css#L324-L390)

## Dependency Analysis
Styling dependencies flow from global imports to feature modules:
- Root layout imports Bootstrap and shared CSS.
- StudentShell imports AdminPages and PortalShell for consistent shell and components.
- Pages import AdminPages for shared UI primitives.
- Feature modules (Chat, Result Card) import their own CSS.

```mermaid
graph LR
Root["app/layout.jsx"] --> Bootstrap["bootstrap.min.css"]
Root --> Admin["AdminPages.css"]
Root --> Shell["PortalShell.css"]
ShellComp["StudentShell.jsx"] --> Admin
ShellComp --> Shell
Page["StudentHome.jsx"] --> Admin
ChatPage["Chat page"] --> ChatCSS["Chat.css"]
ResultPage["Result Card"] --> ResultCSS["ResultCardComponent.css"]
```

**Diagram sources**
- [app/layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [src/components/StudentShell.jsx:26-27](file://src/components/StudentShell.jsx#L26-L27)
- [src/pages_components/StudentHome.jsx:19](file://src/pages_components/StudentHome.jsx#L19)

**Section sources**
- [package.json:11-19](file://package.json#L11-L19)
- [app/layout.jsx:1-5](file://app/layout.jsx#L1-L5)
- [src/components/StudentShell.jsx:26-27](file://src/components/StudentShell.jsx#L26-L27)
- [src/pages_components/StudentHome.jsx:19](file://src/pages_components/StudentHome.jsx#L19)

## Performance Considerations
- Minimize CSS duplication: Reuse shared components and utilities rather than creating ad-hoc styles.
- Limit heavy selectors: Prefer class-based selectors and avoid deep nesting to reduce repaint costs.
- Optimize media queries: Group responsive rules and avoid redundant breakpoints.
- Defer non-critical styles: If needed, load feature-specific CSS conditionally to reduce initial bundle size.
- Monitor CSS specificity: Use consistent naming and avoid !important except for dark mode overrides where necessary.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Inconsistent dark mode: Verify html[data-theme="dark"] is set and overrides are applied; check for conflicting styles using browser dev tools.
- Sidebar not collapsing: Ensure .staff-shell.collapsed class is toggled correctly and media queries target the right breakpoints.
- Chat single-pane behavior: Confirm .chat-shell.thread-open class is applied on mobile when opening a thread.
- Print output missing: Check @media print rules and ensure visibility toggles are correct for containers and tables.

Debugging tips:
- Inspect computed styles to identify overrides.
- Temporarily remove !important in dark mode rules to understand cascade order.
- Validate responsive behavior across device widths.

**Section sources**
- [src/styles/PortalShell.css:134-135](file://src/styles/PortalShell.css#L134-L135)
- [src/styles/PortalShell.css:227-233](file://src/styles/PortalShell.css#L227-L233)
- [src/styles/Chat.css:168-177](file://src/styles/Chat.css#L168-L177)
- [src/styles/ResultCardComponent.css:324-390](file://src/styles/ResultCardComponent.css#L324-L390)

## Conclusion
The styling architecture combines Bootstrap 5 with a robust custom design system centered around AdminPages.css and PortalShell.css. It emphasizes consistent components, CSS variables for theming, comprehensive dark mode support, and responsive patterns tailored for mobile-first experiences. Feature-specific modules encapsulate unique needs while maintaining alignment with shared tokens. Following the outlined guidelines will help maintain consistency, accessibility, and performance as the application evolves.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Cross-Browser Compatibility Strategies
- Use standard CSS properties supported across modern browsers.
- Provide fallbacks for advanced features (e.g., gradients, transitions).
- Test print styles in major browsers to ensure consistent output.

[No sources needed since this section provides general guidance]

### Example Usage Patterns
- Dashboard cards and stats: Use ap-card, ap-card-head, ap-label, and stat-big for consistent presentation.
- Actions and badges: Combine ap-btn variants with ap-badge for clear call-to-actions and status indicators.
- Data tables: Wrap tables in ap-tablewrap and apply ap-table for consistent headers and hover states.

**Section sources**
- [src/pages_components/StudentHome.jsx:64-175](file://src/pages_components/StudentHome.jsx#L64-L175)
- [src/styles/AdminPages.css:192-250](file://src/styles/AdminPages.css#L192-L250)
- [src/styles/AdminPages.css:373-428](file://src/styles/AdminPages.css#L373-L428)