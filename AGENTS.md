# Project Guidelines – Syria Rebuild Hub

## Project Context

- This project is an interactive frontend demo for **Syria Rebuild Hub / إعمار**.
- Primary framework: **React (Vite)**.
- Current styling approach: **CSS + CSS variables** (not Tailwind unless explicitly requested later).
- **Supabase** is used for data persistence and authentication where applicable.
- This is **NOT** a production-ready reconstruction platform.
- All engineering assessments, cost estimates, GIS data, and recommendations are **illustrative demo data**.

## Agreed Scope (Price Quote – Demo Version)

Implement only these three modules unless the user explicitly expands scope:

1. **Homeowner Assessment & Recovery Planning**
   - Homeowner dashboard, add property, interactive assessment, results, damage report, recommendations/recovery plan.
2. **Reconstruction Packages & Cost Estimates**
   - Packages, works, materials, estimated costs, comparison, package interaction.
3. **Government Infrastructure Readiness Dashboard**
   - Indicators, illustrative map, layers, area selection, infrastructure gaps/readiness.

Additional screens already present in Figma (role selection, service-provider profile/orders, marketplace-style provider cards) may be implemented when provided, but must not silently replace or inflate the quote scope without user approval.

## Design Rules

- **Figma screenshots are the primary visual source of truth.**
- Do **not** redesign screens unless explicitly requested.
- Do **not** invent UI elements that are not in the provided design.
- Match layout, spacing, typography, colors, radii, and proportions from the reference.
- Prefer responsive techniques that preserve the original desktop composition.
- Avoid unnecessary absolute positioning for whole-page layouts; absolute positioning is acceptable when matching an exact Figma frame composition.
- Use semantic HTML and accessible patterns (labels, focus states, keyboard access).

## Development Rules

- Before implementing a task: inspect relevant existing files.
- Before significant changes: explain the plan (flow + scenarios) and wait for approval when the user requests that workflow.
- Implement **one feature or screen at a time**.
- Split work into: **(A) visual implementation** then **(B) interactions**.
- Do not implement all screens in a single component.
- Build reusable components only when genuinely reusable.
- Avoid unnecessary abstractions and overengineering.
- Keep components focused and readable.
- Separate UI, hooks, data access, types, and utilities when complexity warrants it.
- Do not place all business logic inside JSX.
- Do not modify unrelated files.
- After implementation: review code, compare against the design reference, and report remaining gaps honestly.
- Do not claim a feature works without verification.

## Supabase Rules

- Never expose the Supabase **service role / secret** key in frontend code.
- Use only the **anon / publishable** key via Vite env (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`).
- Assume RLS must protect data; frontend alone is not security.
- Keep Supabase queries in a dedicated data-access layer when integrating.
- Do not scatter queries across UI components without structure.

## Demo Data Rules

- Assessment scoring/rules live in dedicated modules, not inside page JSX.
- Cost estimates and GIS samples are illustrative.
- Prefer mock/demo data first; connect Supabase feature-by-feature after UI approval.

## Workflow Expectations With the User

1. Analyze / plan before coding when starting a new phase.
2. Analyze each Figma screen before implementing it.
3. Visual match first, then interactions.
4. Screenshot comparison / visual QA after each screen.
5. Supabase schema and integration only after explicit approval.
6. Small, scoped fixes — never rebuild the whole project for a local UI issue.
