# Design

## North Star

(What is this game trying to prove? What feelings should the player have?)
The game is a relaxing fishing / restaurant experience. 
The fishing activity is mostly meditative, dotted by occasional adrenaline spikes. 
The player experiences a strong feeling of anticipation as their catch is about to pop out of water.
Once the fishing activity's done, the player moves to the restaurant to cook their catch and serve it to customers.

## Design Principles

(Add principles here as they emerge from design discussions. Each should capture a recurring "why" that guided multiple decisions.)

Example format:

### Principle Name

**Statement**: Brief principle statement.

**Rationale**: Why this matters. What problem does it solve?

**Examples**: Concrete decisions that followed this principle.

## Core Loop

Cast → Fish → Reel → Collect → Repeat.

The fishing session is the meditative core. The player watches silhouettes drift past underwater, controls a sinker with hold/release, and waits for a bite. The bite moment is the adrenaline spike — a quick reaction window. After hooking a creature, the reeling phase adds a skill layer: drag to intercept more creatures on the way up (max 10). Results reveal full-color creatures, which go into a persistent inventory.

## Decision Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-04-23 | 2D over 3D | Faster iteration loop, easier AI-assisted art, matches relaxing aesthetic |
| 2026-04-23 | Hold/release sinker controls | More meditative than active tapping; sinking is the default state |
| 2026-04-23 | Silhouettes underwater, reveal on surface | Builds anticipation — player doesn't know exactly what they caught until results |
| 2026-04-23 | Max 10 creatures per reel with speed-up | Prevents infinite reeling, creates pressure to be efficient |
