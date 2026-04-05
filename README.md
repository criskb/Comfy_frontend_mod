# MKRShift Safe Frontend Component Process

This README documents a safety-first process for building custom ComfyUI frontend components without breaking existing frontend behavior.

It is written as a reusable operating manual for:

- building custom node UIs inside `custom_nodes/`
- experimenting with richer frontend rendering
- avoiding regressions in stock ComfyUI behavior
- eventually converting this workflow into a Codex skill

The most important rule in this file is simple:

**A custom frontend experiment is a failure if it changes, degrades, or breaks any default ComfyUI feature.**

That includes stock nodes like `Load Image`, stock widgets, menus, dialogs, dropdowns, queue controls, canvas behavior, and desktop-specific integrations.

## Why This Exists

We want custom MKR-style nodes and frontend components, but we do **not** want to corrupt the default ComfyUI frontend in the process.

This matters because ComfyUI frontend work has two very different risk profiles:

1. `custom_nodes/` extension work
   This is the safer and preferred path.

2. core frontend patching
   This is powerful, but high-risk and easy to get wrong.

The trouble starts when those two paths get mixed carelessly. Once that happens, unrelated stock behavior can break. A custom renderer might look cool while something else like `Load Image` silently stops working.

This README exists to stop that.

## Non-Negotiable Safety Rules

These rules should be followed every time.

1. Default to `custom_nodes/`-only solutions.
2. Treat the stock frontend as read-only unless there is a proven architectural blocker.
3. Never patch core frontend files just to get a custom visual effect faster.
4. Never consider a change "done" unless stock nodes still behave normally.
5. If a stock feature regresses, stop immediately and roll back or isolate the change.
6. Never overwrite the desktop app bundle as part of normal development.
7. Always keep a path to launch stock frontend and patched frontend separately.
8. Never let a custom component own state in a way ComfyUI cannot serialize safely.
9. Never couple custom visuals to undocumented internals unless the experiment is explicitly isolated.
10. If a change cannot be isolated, it does not belong in the safe workflow.

## Current Lesson From This Repo

We already saw what happens when the safety boundary gets crossed:

- the custom frontend path started touching core rendering behavior
- stock frontend behavior regressed
- `Load Image` behavior was affected
- debugging became harder because custom renderer work and base frontend stability got entangled

That is exactly what this process is designed to prevent.

## The Correct Mental Model

There are three levels of frontend customization.

### Level 1: Safe Extension

Use `WEB_DIRECTORY` and `app.registerExtension()` from a custom node pack.

This is the preferred path for:

- custom DOM widgets
- node-attached controls
- custom visual shells inside the allowed extension system
- styling custom nodes
- UI behavior that can live entirely in the extension layer

This level should not require altering ComfyUI core files.

### Level 2: Advanced but Still Controlled

Use a custom node pack plus a dev-only patched frontend clone.

This is allowed only when you are exploring:

- true renderer replacement
- custom Vue node shells
- registry-style renderer routing
- internal renderer experiments

This must be isolated from the stock frontend and must never become the default runtime path until it passes regression testing.

### Level 3: Dangerous

Directly modifying or replacing the shipped frontend in a way that affects all normal usage.

This is the path most likely to break:

- `Load Image`
- widget dropdowns
- desktop IPC bridges
- stock context menus
- graph load/save behavior
- selection tools
- undo/redo
- node color behavior

This level should be avoided unless the explicit goal is frontend core development and you are prepared to test the full app.

## Safe Architecture Decision Tree

Before writing code, choose the smallest architecture that can solve the problem.

### Choose `custom_nodes/` Extension First If:

- the component belongs to one node pack
- the UI can be mounted through `WEB_DIRECTORY`
- the component can read/write normal widgets or inputs
- the node can serialize state through standard ComfyUI widget values
- the result does not require replacing ComfyUI's global node renderer

### Choose a Dev-Only Frontend Fork Only If:

- you must replace the node shell itself
- you need a renderer registry ComfyUI does not expose publicly
- the experiment truly cannot be done through the extension system
- you can keep the patched frontend separated from stock runtime

### Do Not Proceed If:

- the change requires hacking multiple unrelated frontend systems
- you cannot explain how to roll it back quickly
- you cannot prove that stock nodes still work after the change

## Official References To Re-Check Before Frontend Work

Before changing anything, re-check current official docs:

- [ComfyUI Custom Node Walkthrough](https://docs.comfy.org/custom-nodes/walkthrough)
- [ComfyUI JavaScript Hooks](https://docs.comfy.org/custom-nodes/js/javascript_hooks)
- [ComfyUI JavaScript Extensions Overview](https://docs.comfy.org/custom-nodes/js/javascript_overview)

Use the official docs as the baseline. If our local experiments depend on behavior outside those docs, treat that path as higher risk.

## Recommended Safe Development Process

Follow this process in order.

### Phase 1: Start Inside `custom_nodes/`

Build the node pack first.

Typical structure:

```text
custom_nodes/MyPack/
├── __init__.py
├── nodes/
│   ├── __init__.py
│   └── my_node.py
├── js/
│   ├── my_pack.js
│   ├── renderers/
│   └── lib/
└── tools/
```

Key principles:

- backend node logic stays in Python
- frontend behavior stays in extension JS
- widget values remain the source of truth
- the node continues to function even if custom visuals fail

### Phase 2: Keep State In Standard ComfyUI Data

Custom controls should read/write one of these:

- normal widget values
- optional inputs
- output values
- a single packed settings payload if the UI is complex

Avoid hiding fragile state in:

- random DOM state
- untracked global variables
- frontend-only memory that disappears on reload

If the custom component disappears, the node should still remain understandable and serializable.

### Phase 3: Mount Custom UI Without Rewriting Core Frontend

Prefer one of these approaches:

1. DOM widget inside a node
2. component widget attached to a node
3. extension hook that enhances node behavior without replacing global rendering

This is the safety line.

If the goal can be achieved here, stop here.

### Phase 4: Add Strong Isolation Boundaries

Every custom UI should answer these questions clearly:

- What backend node owns this UI?
- What widget or input is the source of truth?
- What happens if the UI fails to mount?
- What happens if the graph reloads?
- What happens if ComfyUI updates?

If those answers are vague, the design is too fragile.

### Phase 5: Validate Stock Frontend Behavior

Before calling any change successful, verify at minimum:

1. `Load Image` node opens and works normally.
2. stock dropdown widgets still open and update.
3. stock color picker still works.
4. context menus still open.
5. adding/removing stock nodes still works.
6. queue/run controls still work.
7. workflow save/load still works.
8. node selection and dragging still work.
9. undo/redo still works.
10. no new console errors appear from unrelated stock features.

If any of these fail, the change is not safe.

## The Golden Rule: Do Not Patch Core Frontend For Basic Custom Components

If all you want is:

- a custom toggle
- a knob
- a slider
- a preview panel
- a styled node shell

then the first target should be a custom node extension, not a core frontend patch.

Core patches should be reserved for cases where the extension system truly cannot do the job.

## When a Frontend Fork Is Justified

There are valid reasons to patch a frontend clone.

Examples:

- building a true custom renderer registry
- testing native Vue node shells
- contributing upstream frontend features
- researching architecture for a future renderer API

But this must happen in a **separate patched frontend clone**, not by mutating the normal production frontend path.

### Safe Fork Rules

1. Clone the frontend separately.
2. Never develop directly against the stock desktop bundle.
3. Use a clearly named dev launcher.
4. Keep the patched frontend opt-in.
5. Keep stock frontend launch intact and easy to recover.
6. Treat the fork as experimental until regression-tested.

## Recommended Runtime Separation

Use two clearly separate modes.

### Stock Mode

Used for normal work and baseline verification.

Requirements:

- untouched default frontend
- no experimental overrides
- all stock features expected to work

### Patched Dev Mode

Used only for renderer experiments.

Requirements:

- explicit launcher script
- explicit frontend URL override
- easy restart
- easy rollback

The important point is that these two modes must never be confused.

## Files That Should Be Treated As High-Risk

If you edit any of these, you are no longer in the low-risk path:

- core LiteGraph files
- global node render host components
- graph node manager internals
- slot tracking internals
- desktop integration adapters
- application boot files
- stock widget infrastructure

In practice, be extremely careful with files like:

- `LGraphNode.vue`
- `useGraphNodeManager.ts`
- `useVueNodeResizeTracking.ts`
- `useSlotElementTracking.ts`
- `app.ts`
- desktop-specific Electron bridge files
- stock widget registry or stock widget components

These are system-level files. A mistake here can damage unrelated frontend behavior.

## What A Safe Custom Component Should Look Like

A safe custom component should have these properties:

- it belongs to one custom node or one custom node pack
- it has a clear input/output contract
- it stores durable state in widget values or inputs
- it does not require altering stock widgets
- it fails gracefully
- it is removable without damaging the rest of the app

If the component cannot meet these constraints, it should be treated as an experimental frontend-core project, not a normal node-pack feature.

## Example Safe Build Flow

This is the process I would recommend every time.

### Step 1: Define The Node Backend

Create the node in Python first.

Define clearly:

- inputs
- outputs
- widget state
- return types
- behavior when linked
- behavior when unlinked

The backend should be useful even with no custom frontend.

### Step 2: Register A Frontend Extension

Use `WEB_DIRECTORY` and `app.registerExtension()`.

Keep responsibilities small:

- matching node type
- applying safe UI defaults
- mounting custom UI
- cleaning up on remove

### Step 3: Mount A Scoped Component

The custom component should:

- live under the custom node pack
- only target the intended node class
- avoid touching unrelated nodes
- avoid global monkey patches unless absolutely necessary

### Step 4: Synchronize Through Known Data

Use widget values, inputs, and outputs as the contract.

The custom UI should not invent a second hidden state model unless there is a very strong reason.

### Step 5: Validate Stock Nodes

Immediately test:

- `Load Image`
- another stock widget-heavy node
- a stock preview node
- node coloring
- dropdowns
- workflow reload

This should happen on every serious frontend iteration.

## Regression Checklist

Run this checklist before accepting any frontend customization.

### Core Graph Checks

- can add stock nodes
- can delete stock nodes
- can drag nodes
- can select multiple nodes
- can open node context menus
- can connect/disconnect links
- can save and reload workflow

### Stock Widget Checks

- dropdowns open
- sliders move
- text inputs type normally
- color picker updates correctly
- file pickers open
- image upload nodes still work

### Stock Node Checks

- `Load Image`
- `Preview Image`
- one sampler node
- one text node
- one widget-heavy utility node

### Desktop Checks

- app launches
- dev-mode override works only when intended
- desktop-only actions still work
- no console noise from missing Electron APIs

### Custom Node Checks

- custom node still mounts
- values persist on save/reload
- custom visuals do not shift hitboxes incorrectly
- selection outline matches visible node shape
- slots line up correctly

## If A Stock Feature Breaks

Do this immediately.

1. Stop adding new features.
2. Identify whether the regression came from:
   - extension layer
   - patched frontend layer
   - desktop integration layer
3. Return to stock frontend and verify the issue disappears.
4. Treat the change as unsafe until the cause is isolated.
5. Do not keep building on top of the broken state.

This is especially important for regressions like:

- broken `Load Image`
- broken dropdowns
- broken stock color behavior
- broken node menus

Those are red-alert regressions because they usually mean the experimental code crossed too far into system behavior.

## Recommended Git And Branch Strategy

Keep frontend-core experiments isolated in their own branch.

Suggested pattern:

- one branch for safe node-pack work
- one branch for patched frontend renderer experiments
- one branch for desktop integration experiments

Do not mix all three in one stream of changes if you can avoid it.

## Recommended Validation Commands

At minimum:

```bash
python3 -m py_compile /path/to/custom_nodes_pack/__init__.py /path/to/custom_nodes_pack/nodes/*.py
node --check /path/to/custom_nodes_pack/js/mkr_node.js
pnpm exec vue-tsc --noEmit
DISTRIBUTION=desktop pnpm exec vite build --config vite.config.mts
```

But remember: build success is not enough.

A green build does **not** prove stock ComfyUI behavior is safe.

Manual regression checks are still required.

## How To Turn This Process Into A Codex Skill

This README is intentionally structured so it can be turned into a skill later.

The skill should not just say "build custom frontend components."

It should say:

- build them safely
- prefer `custom_nodes/` first
- isolate frontend forks
- protect stock ComfyUI behavior
- refuse unsafe shortcuts

### Recommended Skill Goal

The skill goal should be something like:

> Design and implement custom ComfyUI frontend components with a safety-first process that preserves stock frontend behavior and isolates any renderer-core experiments from production runtime.

### Recommended Skill Sections

If this becomes a skill, the `SKILL.md` should include:

1. Goal
2. First Move
3. Safety Rules
4. Architecture Decision Tree
5. Safe File Targets
6. High-Risk File Warnings
7. Regression Checklist
8. Rollback Rules
9. Validation Commands
10. Definition of Done

### Recommended First Move For The Skill

The skill should instruct the agent to do this before coding:

1. inspect repo structure
2. identify whether the request can stay inside `custom_nodes/`
3. re-check official ComfyUI docs
4. list the minimum file set that must change
5. state what stock features will be regression-tested

### Recommended Refusal Behavior For The Skill

The skill should actively push back when the requested path is unsafe.

Examples:

- if the request jumps straight to patching core frontend for a simple custom node
- if the change touches stock widget systems unnecessarily
- if there is no rollback path
- if stock frontend behavior is already regressed and the user asks to pile on more features

In those cases, the skill should say:

- this needs isolation first
- this should stay in `custom_nodes/`
- this should be done in a patched fork, not production frontend
- this should not proceed until regressions are cleared

## Recommended Definition Of Done

A custom frontend component is done only when all of this is true:

1. the custom node works
2. the custom UI persists correctly
3. the node saves and reloads correctly
4. the visual shell matches the actual interactive bounds
5. stock nodes still work
6. stock widgets still work
7. `Load Image` still works
8. color picker still works
9. no unrelated frontend behavior regressed
10. there is a clean rollback path

If any one of those is false, the work is not done.

## Practical Recommendation For Future Work

For future MKR component work, the safest default process should be:

1. build backend node first
2. add extension-layer custom UI in `custom_nodes/`
3. validate against stock nodes
4. only then explore richer renderer experiments in a separate patched frontend
5. never merge the patched frontend path into normal usage until it passes the regression checklist

That is the process we should treat as the standard from now on.

## Final Rule

If a custom renderer looks good but breaks `Load Image`, dropdowns, or any other stock frontend behavior, it is not an improvement.

It is a regression.

This extension/addon was created using Codex skill designed by Cris K B https://github.com/criskb/comfyui-node-extension-builder
