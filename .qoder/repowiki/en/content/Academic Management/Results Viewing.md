# Results Viewing

<cite>
**Referenced Files in This Document**
- [StudentResultCheck.jsx](file://src/pages_components/StudentResultCheck.jsx)
- [ResultCardComponent.tsx](file://src/pages_components/ResultCardComponent.tsx)
- [results page.jsx](file://app/(student)/results/page.jsx)
- [resultcard page.jsx](file://app/resultcard/page.jsx)
- [ResultCardComponent.css](file://src/styles/ResultCardComponent.css)
- [subjectUtils.js](file://src/utils/subjectUtils.js)
- [supabaseClient.js](file://src/supabaseClient.js)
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

## Introduction
This document explains the results viewing system for students, focusing on:
- The StudentResultCheck component that authenticates and retrieves a student’s result using name and access token.
- The ResultCardComponent that renders term-based academic results, subject-wise breakdowns, affective and psychomotor traits, grading tables, and print-friendly layouts.
- Data flow from Supabase to rendering, including grade aggregation, percentage calculations, and performance metrics visualization.
- Responsive design patterns, accessibility considerations, error handling, caching strategies, and integration points with the broader academic management system.

## Project Structure
The results feature is implemented across two pages and two main components:
- app/(student)/results/page.jsx routes to StudentResultCheck.jsx.
- app/resultcard/page.jsx renders ResultCardComponent.tsx as a standalone printable report card.
- StudentResultCheck.jsx handles credential verification and stores large payloads in localStorage to avoid HTTP 431 errors.
- ResultCardComponent.tsx reads data from props or localStorage, computes grades and averages, and renders the report card.

```mermaid
graph TB
A["app/(student)/results/page.jsx"] --> B["StudentResultCheck.jsx"]
B --> C["Supabase (jmis_result, jmis_student, jmis_settings, jmis_result_history)"]
B --> D["localStorage (studentResultData, studentPassportData)"]
D --> E["app/resultcard/page.jsx"]
E --> F["ResultCardComponent.tsx"]
F --> G["Supabase (jmis_settings, jmis_result, jmis_class_specific_fees, jmis_paymentsinfo)"]
F --> H["ResultCardComponent.css"]
F --> I["subjectUtils.js"]
```

**Diagram sources**
- [results page.jsx:1-8](file://app/(student)/results/page.jsx#L1-L8)
- [StudentResultCheck.jsx:1-204](file://src/pages_components/StudentResultCheck.jsx#L1-L204)
- [resultcard page.jsx:1-26](file://app/resultcard/page.jsx#L1-L26)
- [ResultCardComponent.tsx:1-1060](file://src/pages_components/ResultCardComponent.tsx#L1-L1060)
- [ResultCardComponent.css:1-390](file://src/styles/ResultCardComponent.css#L1-L390)
- [subjectUtils.js:1-392](file://src/utils/subjectUtils.js#L1-L392)

**Section sources**
- [results page.jsx:1-8](file://app/(student)/results/page.jsx#L1-L8)
- [resultcard page.jsx:1-26](file://app/resultcard/page.jsx#L1-L26)

## Core Components
- StudentResultCheck.jsx: Securely verifies credentials, enforces school settings (lock and date gate), queries results and passport, persists large payloads to localStorage, and navigates to the printable result card.
- ResultCardComponent.tsx: Renders the report card with term selection, subject-wise results, overall scores, traits, skills, grading table, class position, fees, and print functionality. It also fetches additional context like settings, class peers, fees, and payments when not provided via props.

Key responsibilities:
- Credential gating and fallback to archived results.
- Term-based data selection and normalization.
- Grade computation and color-coded scoring.
- Class ranking by total score or midterm test sum.
- Print-friendly layout and responsive CSS.

**Section sources**
- [StudentResultCheck.jsx:1-204](file://src/pages_components/StudentResultCheck.jsx#L1-L204)
- [ResultCardComponent.tsx:1-1060](file://src/pages_components/ResultCardComponent.tsx#L1-L1060)

## Architecture Overview
The system uses Next.js client components and Supabase for data access. Large result payloads are stored in localStorage to avoid URL size limits. The result card supports both general term and midterm views.

```mermaid
sequenceDiagram
participant User as "User"
participant ResultsPage as "results/page.jsx"
participant Check as "StudentResultCheck.jsx"
participant Supa as "Supabase Client"
participant LS as "localStorage"
participant CardPage as "resultcard/page.jsx"
participant Card as "ResultCardComponent.tsx"
User->>ResultsPage : Navigate to /results
ResultsPage->>Check : Render StudentResultCheck
Check->>Supa : Query jmis_settings (lock/date)
Check->>Supa : Query jmis_result by name+token
alt Not found
Check->>Supa : Query jmis_result_history (archived)
end
Check->>Supa : Lookup passport (jmis_student)
Check->>LS : Store studentResultData + studentPassportData
Check->>CardPage : Navigate to /resultcard?selectedTerm&resultType
CardPage->>Card : Render ResultCardComponent(selectedTerm,resultType)
Card->>LS : Read stored data
Card->>Supa : Fetch settings/classmates/fees/payments (if needed)
Card-->>User : Render report card (printable)
```

**Diagram sources**
- [StudentResultCheck.jsx:38-119](file://src/pages_components/StudentResultCheck.jsx#L38-L119)
- [resultcard page.jsx:10-16](file://app/resultcard/page.jsx#L10-L16)
- [ResultCardComponent.tsx:113-141](file://src/pages_components/ResultCardComponent.tsx#L113-L141)
- [ResultCardComponent.tsx:281-395](file://src/pages_components/ResultCardComponent.tsx#L281-L395)

## Detailed Component Analysis

### StudentResultCheck.jsx
Purpose:
- Enforce school-level gates (resultLock and checkResult date).
- Validate inputs (name, PIN, result type, selected term).
- Verify credentials against jmis_result; if missing, fall back to jmis_result_history.
- Retrieve passport image reference from jmis_student with case-insensitive matching and token-only fallback.
- Persist large payloads to localStorage and navigate to the printable result card with small query parameters.

Key behaviors:
- Settings refresh ensures gates match the public site.
- Error handling shows user-friendly toast messages and continues gracefully when passport is missing.
- Navigation passes selectedTerm and resultType via URL; payload via localStorage.

```mermaid
flowchart TD
Start(["Submit Form"]) --> Gates{"Locked or Date Not Open?"}
Gates --> |Yes| ShowMessage["Show locked/unavailable message"]
Gates --> |No| Validate["Validate name, PIN, resultType, selectedTerm"]
Validate --> Valid{"All valid?"}
Valid --> |No| ToastError["Toast validation error"]
Valid --> |Yes| QueryResult["Query jmis_result by name+token"]
QueryResult --> Found{"Found?"}
Found --> |No| QueryHistory["Query jmis_result_history (archived)"]
QueryHistory --> HistoryFound{"Archived found?"}
HistoryFound --> |No| ToastNotFound["Toast invalid credentials"]
HistoryFound --> |Yes| UseArchived["Use archived result"]
Found --> |Yes| UseLive["Use live result"]
UseArchived --> Passport["Lookup passport (jmis_student)"]
UseLive --> Passport
Passport --> LocalStore["Persist to localStorage"]
LocalStore --> Navigate["Navigate to /resultcard with selectors"]
Navigate --> End(["Done"])
```

**Diagram sources**
- [StudentResultCheck.jsx:38-119](file://src/pages_components/StudentResultCheck.jsx#L38-L119)

**Section sources**
- [StudentResultCheck.jsx:18-119](file://src/pages_components/StudentResultCheck.jsx#L18-L119)

### ResultCardComponent.tsx
Purpose:
- Render a comprehensive academic report card for a selected term and result type (general or midterm).
- Normalize and aggregate subject results, compute averages and grades, show affective and psychomotor domains, and provide print functionality.
- Optionally fetch supplementary data (settings, classmates, fees, payments) when not provided via props.

Props interface:
- studentData?: ExtendedStudentData
- passport?: any
- selectedTerm?: string
- resultType?: string

ExtendedStudentData includes:
- id, key, session, nextTermBegins, term, nextTermFees, schoolOpened
- studentName, studentClass, studentId
- overall1st, overall2nd, overall3rd
- term1Subjects, term2Subjects, term3Subjects
- token, uploadResult
- Optional: settings[], classList[], payments[], classBal[], classFees[], preventTokenUpdate

SubjectResult fields:
- test, project, examination, note, homework, ca1, exam, cbt, grade, total, remark, subjectName

Overall structure:
- Header with school info, logo, and optional passport image.
- Compact student info section (session, term, pin, next term begins, days present/absent, position, totals, average, grade).
- Academic results table (subject-wise columns vary by midterm/general).
- Affective domain and Psychomotive domain tables with rating keys.
- Score range and grade meaning table.
- Footer with teacher/head comments and next term fees.

Data flow and processing:
- Reads data from props, router query, or localStorage.
- Determines isMidterm based on resultType or selectedTerm.
- Selects term-specific subjects and overall scores.
- Filters out subjects without any score fields.
- Normalizes subject names using normalizeSubjectName to deduplicate and standardize labels.
- Computes midtermTotal as sum of test scores for midterm view.
- Calculates class position by sorting peers’ totals (or midterm tests) and assigning ranks with ties handled.
- Color-codes scores and grades using getColorForScore and getColorForGrade.
- Renders grading table appropriate to midterm vs general.
- Updates token count on first render unless prevented.

Grading logic:
- General term:
  - Score ranges: 96–100 → A+, 86–95 → A, 80–85 → B+, 70–79 → B, 66–69 → C+, 56–65 → C, 46–55 → D, 0–45 → E.
- Midterm:
  - Score ranges: 29–30 → A+, 26–28 → A, 24–25 → B+, 21–23 → B, 20 → C+, 17–19 → C, 14–16 → D, 0–13 → E.

Percentage and GPA:
- Average per term is computed as total divided by number of subjects.
- No explicit GPA calculation is implemented; the system uses letter grades and numeric totals.

Error handling:
- Graceful fallbacks when passport images fail to load.
- Empty states when no results are available or when tokenCount <= 0.
- Console logging for network errors while preserving UI stability.

Caching strategy:
- Uses localStorage to store large result and passport payloads to avoid HTTP 431 errors.
- Avoids unnecessary API calls when data is already provided via props.

Accessibility:
- Semantic HTML sections and headings.
- Descriptive alt text for images.
- Color coding is supplemented with text labels (grades and remarks).

Print-friendly layout:
- Dedicated @media print styles hide non-print elements and ensure borders and colors are preserved.
- Print button triggers window.print().

Responsive design:
- Media queries adjust font sizes, padding, and line heights for mobile devices.
- Tables remain readable with compact styling.

```mermaid
classDiagram
class ResultCardComponent {
+props.studentData
+props.passport
+props.selectedTerm
+props.resultType
+state.settings
+state.studentList
+state.payments
+state.classBal
+state.classFees
+getOverallScore()
+resultScore()
+calculatePositionUsingSubjectScores()
+getColorForScore(score)
+getColorForGrade(grade)
+getMidtermGrade(score)
+renderGradingTable()
+handlePrint()
}
class SubjectResult {
+test
+project
+examination
+note
+homework
+ca1
+exam
+cbt
+grade
+total
+remark
+subjectName
}
class Overall {
+overallGrade
+overallTotal
+overallRemark
+daysPresent
+daysAbsent
+punctuality
+neatness
+honesty
+coOperation
+leadership
+helpingOthers
+emotionalStability
+health
+attentiveness
+attitudeToSchoolWork
+handWriting
+verbalFrequency
+games
+handlingTools
+drawingPainting
+musicalSkills
+debitAmount
}
ResultCardComponent --> SubjectResult : "renders"
ResultCardComponent --> Overall : "reads"
```

**Diagram sources**
- [ResultCardComponent.tsx:14-89](file://src/pages_components/ResultCardComponent.tsx#L14-L89)
- [ResultCardComponent.tsx:172-276](file://src/pages_components/ResultCardComponent.tsx#L172-L276)
- [ResultCardComponent.tsx:424-546](file://src/pages_components/ResultCardComponent.tsx#L424-L546)
- [ResultCardComponent.tsx:549-636](file://src/pages_components/ResultCardComponent.tsx#L549-L636)

**Section sources**
- [ResultCardComponent.tsx:91-170](file://src/pages_components/ResultCardComponent.tsx#L91-L170)
- [ResultCardComponent.tsx:172-276](file://src/pages_components/ResultCardComponent.tsx#L172-L276)
- [ResultCardComponent.tsx:281-395](file://src/pages_components/ResultCardComponent.tsx#L281-L395)
- [ResultCardComponent.tsx:424-546](file://src/pages_components/ResultCardComponent.tsx#L424-L546)
- [ResultCardComponent.tsx:549-636](file://src/pages_components/ResultCardComponent.tsx#L549-L636)
- [ResultCardComponent.tsx:687-698](file://src/pages_components/ResultCardComponent.tsx#L687-L698)
- [ResultCardComponent.tsx:700-1060](file://src/pages_components/ResultCardComponent.tsx#L700-L1060)

### Styling Approach (CSS Modules vs Global Styles)
- The component imports a global stylesheet (ResultCardComponent.css) rather than CSS modules.
- Styles define compact tables, result tables, trait/skill cards, grading tables, and print rules.
- Responsive breakpoints at 768px and 480px adjust font sizes, paddings, and line heights.
- Print media queries hide non-print content, enforce visibility for the report card container, and preserve colors and borders.

Note:
- While the documentation objective mentions CSS modules, the current implementation uses a single global CSS file. If CSS modules are required, refactor imports to use module-scoped classes.

**Section sources**
- [ResultCardComponent.css:1-390](file://src/styles/ResultCardComponent.css#L1-L390)

## Dependency Analysis
External dependencies and integrations:
- Supabase client configured via environment variables.
- React Icons for UI icons.
- Bootstrap CSS for base styles and utilities.
- react-toastify for user feedback.
- Next.js navigation utilities.

Internal dependencies:
- subjectUtils.js provides subject normalization and abbreviation mappings used to deduplicate and format subject names.

```mermaid
graph LR
SRC["StudentResultCheck.jsx"] --> SUPA["supabaseClient.js"]
CARD["ResultCardComponent.tsx"] --> SUPA
CARD --> UTILS["subjectUtils.js"]
CARD --> BOOT["Bootstrap CSS"]
CARD --> ICONS["React Icons"]
CARD --> TOAST["react-toastify"]
CARD --> NEXT["Next Router"]
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [subjectUtils.js:1-392](file://src/utils/subjectUtils.js#L1-L392)
- [StudentResultCheck.jsx:1-16](file://src/pages_components/StudentResultCheck.jsx#L1-L16)
- [ResultCardComponent.tsx:1-12](file://src/pages_components/ResultCardComponent.tsx#L1-L12)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [subjectUtils.js:1-392](file://src/utils/subjectUtils.js#L1-L392)

## Performance Considerations
- Avoid HTTP 431 errors by storing large payloads in localStorage instead of passing them through URL query strings.
- Conditional fetching: only call Supabase endpoints when data is not already provided via props.
- Deduplicate subjects using a Map keyed by normalized subject names to reduce redundant rows.
- Minimize re-renders by separating concerns: keep heavy computations (sorting, ranking) within memoized functions where possible.
- Token usage tracking updates once on mount unless prevented.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid credentials: Ensure student name and access token match records in jmis_result or jmis_result_history.
- Locked results: School may have enabled resultLock or set a future checkResult date.
- Missing passport image: The component warns but continues; verify storage permissions and image path.
- No results found: Confirm that the selected term and result type exist for the student.
- Token exhausted: When tokenCount reaches zero, the component displays an informative screen directing users to request a new token.

Operational tips:
- Clear localStorage entries if corrupted or stale data is observed.
- Verify environment variables for Supabase URL and anon key.
- For print issues, ensure browser print settings allow background graphics and colors.

**Section sources**
- [StudentResultCheck.jsx:52-119](file://src/pages_components/StudentResultCheck.jsx#L52-L119)
- [ResultCardComponent.tsx:654-685](file://src/pages_components/ResultCardComponent.tsx#L654-L685)

## Conclusion
The results viewing system provides a secure, flexible, and accessible way for students to view their academic performance. It supports both general term and midterm views, normalizes and aggregates subject results, computes averages and grades, and presents affective and psychomotor domains alongside practical information such as class position and fees. The architecture leverages Supabase for data retrieval, localStorage for efficient payload handling, and responsive, print-friendly styles for optimal presentation across devices.

[No sources needed since this section summarizes without analyzing specific files]