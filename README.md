# Emoji Dodge – Mobile Arcade Game

## Project Overview
Emoji Dodge is a bite-sized arcade game where you slide a hero across the bottom of the screen to avoid a storm of falling emojis. The goal is simple: survive as long as possible and rack up a high score as the pace ramps up.

## Tech Stack
- React + Vite
- Capacitor (iOS/Android wrapper)
- CSS animations and effects

## How To Run
### Web (local)
1. `cd project-source`
2. `npm install`
3. `npm run dev`

### Mobile (Capacitor)
1. `cd project-source`
2. `npm run build`
3. `npx cap add ios`
4. `npx cap add android`
5. `npx cap sync`
6. `npx cap open ios` or `npx cap open android`

## Development Approach
- Start with a clean game loop (requestAnimationFrame) and keep state minimal.
- Use touch-friendly pointer controls for smooth horizontal movement.
- Add a simple difficulty curve by increasing fall speed and spawn rate over time.
- Polish the UI with a bold, arcade-inspired layout and readable score panel.

## Controls
- Drag anywhere in the arena to move the player.
- Arrow keys also work on desktop.
