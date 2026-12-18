# Handoff — Property Info (معلومات العقار)

Use this file as the sole project context for the next chat. Do not re-read the long prior transcript unless a detail is missing here.

## Project

- Path: `C:\Users\acer\Desktop\syria_rebuild_hub_project`
- React + Vite, Arabic RTL, CSS variables (not Tailwind)
- Rules: `AGENTS.md` (Figma is visual source of truth; one screen at a time; visual A then interactions B; demo data only; no service-role Supabase key in frontend)
- Quote scope: homeowner assessment, reconstruction packages, government GIS — do not inflate scope

## Flow status

1. Role selection — done  
2. Beneficiary Personal Info — done (neighborhood is **free text**, not select)  
3. **Beneficiary Property Info — done** (photo CTA + notes row + optional local photos)  
4. Services / packages — next after Property Info  

## Approved task (do this now)

User approved analysis. Implement Property Info bottom-section alignment:

### A — Visual
- Add Figma photo launcher **«اضافة صور للعقار»**
  - Absolute frame coords on 1720×1650 canvas: `left:169 top:1422 width:460 height:88`
  - Background `#9DBBA6`, radius `20px`, white label 19px/600, camera icon
- Place notes field beside it: `left:661 top:1422 width:955 height:88` (border `#CFDDD7`, radius 12)
- Keep Next button at `left:170 top:1572 width:160 height:54` (`#17665A`)
- Match existing page scaler pattern (`aspect-ratio: 1720 / 1650`) like current `PropertyInfo.css`

### B — Interactions
- Local image pick for demo only (no server upload); photos **optional**
- Keep existing validation in `src/validation/propertyInfoRules.js`
- Do not require photos to submit

## Already implemented (reuse, do not rebuild)

- `src/pages/beneficiary/PropertyInfo.jsx` — map demo, address/area/floors, 4 property types, 9 damage services + severity, notes, next → `/beneficiary/services`, localStorage `emaar_beneficiary_property`
- `src/pages/beneficiary/PropertyInfo.css` — Figma absolute layout (notes currently full-width ~1390; **replace with photo+notes row**)
- `src/data/propertyAssessment.js` — types, services, legend, `DEMO_MAP_LOCATION`
- `src/validation/propertyInfoRules.js` — location, address, area, floors, type, services+severity, notes

## Main gap vs current code

Current notes block is full-width with title «تفاصيل أخرى» / «اختياري». Figma handoff instead uses:
- photo CTA (left geometrically) + notes input (right of it) on the same row at y=1422
- no separate full-width notes title row required if handoff CSS is followed; keep placeholder guidance inside the notes field

## Design references

- Screenshot: `C:\Users\acer\.cursor\projects\c-Users-acer-Desktop-syria-rebuild-hub-project\assets\image-1f560733-6b19-4f58-9977-fe401a95fc15.png`
- Full SVG+CSS handoff is in prior chat transcript (duplicate user msgs with `viewBox="0 0 1720 1650"` / clip `clip0_2_272`). Prefer existing code + this handoff file + screenshot over re-parsing the huge SVG unless coords conflict.
- Prior chat id: `17287196-cd74-4f54-b90f-a883fc133b96`

## Personal Info note (already shipped)

- `الحي` is a manual text input; validation allows Arabic neighborhood name (min length etc. in `personalInfoRules.js`)

## After Property Info

Stop and ask for Services screen Figma/SVG before implementing packages UI, unless it already exists and user asks to continue.

## Verify

- `npm run build` must succeed
- Compare bottom row to Figma screenshot after changes
