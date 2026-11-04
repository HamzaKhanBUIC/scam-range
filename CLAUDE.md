# Hackathon app

2-hour hackathon build. Ship ONE polished, working core flow, not many half-features.
The spec lives in `PLAN.md` (write it in Plan mode first: problem, core flow, screens, data, 90-second demo script).

## Commands
- Dev: `npm run dev` (http://localhost:5173, also in `.claude/launch.json` for the Browser pane)
- Typecheck: `npm run typecheck` · Lint: `npm run lint` · Build: `npm run build`
- Add UI components: `npx shadcn@latest add <name>` (components land in `src/components/ui`)
- Deploy: `npx vercel` (preview) / `npx vercel --prod`
- A Stop hook runs typecheck + lint and blocks finishing while they fail. Fix the errors; don't work around the hook.

## Stack
Vite + React 19 + TypeScript 7 + Tailwind v4 + shadcn/ui + lucide-react. Import alias `@/` → `src/`.
Persist with localStorage unless PLAN.md says a backend (Supabase) is needed.

## Machine limits (8 GB RAM, 2-core i3)
- One dev server, one browser at a time. No parallel builds.
- Subagents: at most 2 at once, prefer read-only ones. Worktrees: at most 1 extra (each needs `npm install`).
- For web research, use the `gemini-researcher` agent (Gemini 3.8 Flash via `agy`); it costs no Claude tokens.

## Quality bar (anti-slop)
- Every button, link and form works, or it is removed. No "Coming soon", no lorem ipsum, no TODO in UI.
- No fake metrics or testimonials ("10k users", "★★★★★"). Seed data is realistic and domain-specific, in `src/data/`.
- Every async view has loading, empty, and error states. Forms validate and show inline errors.
- Keyboard accessible: visible focus rings, labels on inputs, buttons are `<button>`.
- Responsive down to 375px wide.

## Design (avoid the generic AI look)
- Banned: Inter/Roboto/Arial/system-ui as the display font, purple→blue gradients, glassmorphism, emoji as icons, a generic 3-card "features" grid, centering everything.
- Choose ONE distinctive Google Fonts pairing and ONE dominant color + ONE sharp accent, defined as CSS variables in `src/index.css`. Record the choice in PLAN.md.
- Strong type-scale contrast, deliberate spacing scale, one orchestrated entrance animation (not scattered effects).
- Use shadcn components but restyle the tokens; lucide icons only, consistent size/stroke.

## Workflow
1. Build in vertical slices (UI + logic + data for one step of the flow).
2. After each slice: open it in the Browser pane, click through the flow, check the console, screenshot, fix.
3. Commit after each working slice with a descriptive message.
4. At feature freeze: run the `ui-reviewer` agent, then `/impeccable polish`, then `/code-review`.
5. Report evidence (command output, screenshot), never just "it works".

## Gotchas (learned in the dry run)
- Browser-pane screenshots can lag a render. Before "fixing" something, confirm state with `read_page` or a JS check.
- Mobile overflow: page grids need `grid-cols-1` (an implicit grid column grows to fit `truncate` text). Check `document.documentElement.scrollWidth === clientWidth` at 375px.
- Atkinson-style slashed zeros look like strikethrough on money; set amounts in the display font.
- shadcn here is the Base UI flavour (`base-nova`): no `asChild`, use `aria-disabled` + a toast when a disabled control needs to explain itself.
- Every toast that confirms a destructive or money-moving action gets an Undo.
