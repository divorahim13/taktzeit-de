# TaktZeit DE · ArbZG Arbeitszeiterfassung & DATEV Lohn CSV

Live Demo: https://taktzeit-de.vercel.app

Portfolio: https://www.devdivo.my.id

## Overview

German ArbZG (`Arbeitszeitgesetz`) compliant time-tracking and shift-compliance workbench with automated rest-period/overtime guards and DATEV Lohn CSV export.

## Stack & Modules

- **Core Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, Zod, Vitest, Playwright
- **Key Modules:** Shift Matrix, ArbZG Compliance Validator, DATEV Lohn CSV Exporter

## Local Development & Verification

```bash
npm install
npm run dev         # Start local development server
npm run typecheck   # Strict TypeScript check
npm run lint        # ESLint verification
npm run test        # Vitest unit tests
npm run build       # Production Next.js build
npm run test:e2e    # Playwright end-to-end tests
```

---

Copyright (c) 2026 Divo Tarjono (devdivo.my.id)