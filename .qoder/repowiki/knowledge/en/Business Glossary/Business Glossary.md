---
kind: business_term
name: Business Glossary
category: business_term
scope:
    - '**'
---

### Quick links
- Definition：The dashboard section on the student home page that renders five shortcut buttons to major features (announcements, assignments, attendance, results, etc.). Buttons use the shared `.ap-btn` class plus a color variant (e.g. `green`) to render visible text on a gradient background.
- Aliases：quick link session、quick link buttons

### My contact information
- Definition：The contact details section of the student profile page where students can edit personal fields such as sex, parent/guardian contact, address, and email. Saves persist via Supabase update and are tracked by an audit log based on changed form keys.
- Aliases：contact section

### Access token
- Definition：The student's login credential stored on the `jmis_student` row under the `token` field; displayed on the profile page with a copy button and serves as the sole means for students to authenticate into the system.
- Aliases：student token
