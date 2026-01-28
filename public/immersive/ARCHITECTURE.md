# Architecture Documentation

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     User Interface Layer                    │
├─────────────────────────────────────────────────────────────┤
│  HTML Structure (6 Chapters)                                │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐          │
│  │ Entry   │ │Identity │ │ Skills  │ │ Projects│  ...     │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘          │
└─────────────────────────────────────────────────────────────┘
                            ▲
                            │ DOM Events
                            │
┌─────────────────────────────────────────────────────────────┐
│                   Controller Layer                         │
├─────────────────────────────────────────────────────────────┤
│  ChapterController  - Chapter transitions                    │
│  ProgressController  - Progress tracking                    │
│  EntryController    - Entry animations                      │
│  IdentityController - Identity animations                   │
│  SkillsController   - Canvas visualization                  │
│  ProjectsController - Project carousel                      │
│  MindController     - Mind animations                       │
│  ContactController  - Terminal reveal                       │
│  MouseFollower      - Mouse interactions                    │
│  KeyboardController- Keyboard navigation                   │
│  AccessibilityMgr   - WCAG compliance                       │
└─────────────────────────────────────────────────────────────┘
                            ▲
                            │ State Updates
                            │
┌─────────────────────────────────────────────────────────────┐
│                  State Management Layer                     │
├─────────────────────────────────────────────────────────────┤
│  StateManager (Observer Pattern)                           │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ State Object:                                         │ │
│  │ - currentChapter                                     │ │
│  │ - isJourneyStarted                                   │ │
│  │ - skillInteracted                                    │ │
│  │ - currentProject                                     │ │
│  │ - isTransitioning                                    │ │
│  └──────────────────────────────────────────────────────┘ │
│                      ↑                                       │
│              Subscribe/Notify                               │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### User Interaction Flow

```
User Action
    ↓
Event Listener (in Controller)
    ↓
State Update (via StateManager)
    ↓
Notify Observers
    ↓
DOM Update / Animation Trigger
    ↓
Visual Feedback
```

### Example: Chapter Navigation

```
User clicks "Continue" button
    ↓
Button event listener fires
    ↓
ChapterController.nextChapter() called
    ↓
Validate state (not transitioning, not last chapter)
    ↓
StateManager.setState({ currentChapter: current + 1 })
    ↓
Observers notified:
    - ChapterController updates visibility
    - ProgressController updates progress bar
    - Chapter animations triggered
    ↓
User sees new chapter with animations
```

### Example: Skill Interaction

```
User hovers over skill node
    ↓
Canvas mousemove event
    ↓
SkillsController detects hover (distance calculation)
    ↓
Node.hovered = true
    ↓
Animation loop renders hover state (larger, brighter)
    ↓
User sees visual feedback (glow, cursor change)
    ↓
User clicks node
    ↓
Canvas click event
    ↓
SkillsController.selectSkill(node)
    ↓
Update DOM with skill details
    ↓
Enable "Continue" button
    ↓
User can proceed to next chapter
```

## Component Hierarchy

```
Application (init)
├── StateManager
│   └── Observers (Controllers)
├── DOM (Cached references)
├── Controllers
│   ├── ChapterController
│   ├── ProgressController
│   ├── EntryController
│   ├── IdentityController
│   ├── SkillsController
│   │   ├── Canvas rendering
│   │   ├── Node management
│   │   └── Connection drawing
│   ├── ProjectsController
│   ├── MindController
│   ├── ContactController
│   ├── MouseFollower
│   ├── KeyboardController
│   └── AccessibilityManager
└── Event Listeners
    ├── Mouse events
    ├── Keyboard events
    ├── Touch events
    └── Button clicks
```

## Animation Architecture

### Animation Types

1. **CSS Animations** (Entry, Identity, Mind, Projects)
   - Defined in styles.css
   - Triggered by class additions
   - Hardware-accelerated

2. **Canvas Animations** (Skills constellation)
   - Rendered via requestAnimationFrame
   - 60fps smooth animation
   - Interactive (responds to mouse)

3. **Custom JS Animations** (Name typing, Terminal)
   - Controlled via JavaScript
   - Precise timing control
   - Complex sequencing

### Animation Loop (Skills Chapter)

```
requestAnimationFrame
    ↓
Update node positions (floating animation)
    ↓
Clear canvas
    ↓
Draw connections (between related skills)
    ↓
Draw nodes (with hover effects)
    ↓
requestAnimationFrame (loop)
```

## State Diagrams

### Chapter State Transitions

```
[Entry] --(Begin)--> [Identity] --(Continue)--> [Skills]
                                                          │
                                                          ▼
[Contact] <--(Continue)-- [Mind] <--(Continue)-- [Projects]
                                                          │
                                                   (skill interacted)
```

### Skill Interaction State

```
[Initial]
    │
    │ (hover)
    ▼
[Hovered] ──┐
    │       │
    │       │ (click)
    ▼       │
[Selected]  │
    │       │
    │       │ (click different)
    ▼       │
[New Selected] ◄────────┘
```

### Project Navigation State

```
[Project 1] <--> [Project 2] <--> [Project 3]
     ▲              ▲              ▲
     │              │              │
  (dot click)   (dot click)   (dot click)
  (arrow nav)   (arrow nav)   (arrow nav)
```

## Key Technical Decisions

### 1. Why Observer Pattern for State?

**Pros:**
- Loose coupling between components
- Easy to add new observers
- Single source of truth
- Simple debugging (log all state changes)

**Cons:**
- Slightly more boilerplate
- Need to manage subscriptions

**Decision:** Benefits outweigh costs for this scale.

### 2. Why Canvas for Skills?

**Pros:**
- Performance (many animated elements)
- Complex visual effects (glows, gradients)
- Full control over rendering
- Interactive (hover detection)

**Cons:**
- Less accessible than DOM
- Requires more code
- Harder to style with CSS

**Decision:** Performance and visual quality are priorities here.
Accessibility is maintained through skill details panel.

### 3. Why CSS Classes for Animations?

**Pros:**
- Hardware acceleration
- Smooth transitions
- Easy to trigger (add/remove class)
- Responsive to prefers-reduced-motion

**Cons:**
- Less control than JS animations
- Can't interrupt mid-animation

**Decision:** Perfect for chapter transitions and reveals.
JS used only when precise timing is needed.

## Performance Optimizations

### 1. DOM Caching
```javascript
const DOM = {
    chapters: Array.from(document.querySelectorAll('.chapter')),
    // ... cache all elements at init
};
```
**Benefit:** No repeated DOM queries during animations.

### 2. requestAnimationFrame
```javascript
function animate() {
    // Update and render
    requestAnimationFrame(animate);
}
```
**Benefit:** Syncs with browser refresh rate, smooth 60fps.

### 3. CSS Transforms
```css
transform: translateY(30px);
```
**Benefit:** Hardware-accelerated, no layout recalculation.

### 4. Event Delegation (where applicable)
```javascript
document.addEventListener('keydown', handleKeyNavigation);
```
**Benefit:** One listener instead of many.

## Accessibility Implementation

### 1. Semantic HTML
```html
<main id="main-content">
    <section class="chapter" aria-labelledby="identity-title">
        <h2 id="identity-title">Identity</h2>
    </section>
</main>
```

### 2. ARIA Labels
```html
<button aria-label="Continue to next chapter">Continue</button>
```

### 3. Keyboard Navigation
```javascript
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') nextChapter();
});
```

### 4. Focus Management
```javascript
button.addEventListener('focus', () => {
    button.style.outline = '2px solid #e11d48';
});
```

### 5. Reduced Motion
```javascript
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.add('reduced-motion');
}
```

## Code Organization

### File Responsibilities

**index.html (300 lines)**
- Semantic structure
- Chapter markup
- Accessibility attributes
- No logic

**styles.css (700 lines)**
- CSS variables (design tokens)
- Component styles
- Responsive breakpoints
- Animation keyframes
- Print styles

**app.js (800 lines)**
- State management
- Controllers (11 total)
- Event handling
- Animation logic
- Accessibility features

### Controller Pattern

Each controller follows this pattern:

```javascript
const ControllerName = {
    // State
    initialized: false,
    // Methods
    init() { /* setup */ },
    performAction() { /* logic */ },
    cleanup() { /* teardown */ }
};
```

Benefits:
- Consistent API
- Easy to understand
- Simple to test
- Clear boundaries

## Testing Strategy

### Manual Testing Checklist

- [ ] All chapters load correctly
- [ ] Animations play smoothly
- [ ] Navigation works (buttons + keyboard)
- [ ] Progress indicator updates
- [ ] Skills constellation interactive
- [ ] Projects carousel functional
- [ ] Terminal reveal works
- [ ] Mouse follower smooth
- [ ] Responsive on mobile
- [ ] Keyboard navigation complete
- [ ] Screen reader compatible
- [ ] Reduced motion respected
- [ ] No console errors

### Browser Testing

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile Safari (iOS)
- Mobile Chrome (Android)

## Maintenance Guide

### Adding a New Skill

1. Update `SkillsController.skills` array:
```javascript
{ 
    name: 'NewSkill', 
    description: 'Description',
    experience: 'X years',
    category: 'category'
}
```

2. Node created automatically in `createNodes()`

### Adding a New Project

1. Add project HTML in `index.html`:
```html
<article class="project-card" data-project="4">
    <!-- project content -->
</article>
```

2. Update `totalProjects` in state

3. Adjust carousel logic if needed

### Changing Accent Color

1. Update CSS variable:
```css
--color-accent: #your-color;
```

2. All components update automatically

## Known Limitations

1. **Canvas Accessibility**: Skills constellation not fully accessible to screen readers
   - **Mitigation**: Text-based skill details panel

2. **Mobile Canvas**: Touch interaction on canvas less precise
   - **Mitigation**: Larger touch targets, visual feedback

3. **No Persistence**: Progress not saved on refresh
   - **Future**: Add localStorage support

## Future Enhancements

1. **Progress Persistence**: Save progress in localStorage
2. **More Animations**: Variety of reveal animations
3. **Sound Effects**: Optional audio feedback
4. **Gesture Support**: Swipe navigation on mobile
5. **Performance Metrics**: Monitor FPS, optimize if needed
6. **A/B Testing**: Test different animation timings
7. **Analytics**: Track chapter completion rates
8. **Localization**: Multi-language support

---

**Architecture Version:** 1.0  
**Last Updated:** 2024  
**Maintainer:** Senior Front-end Engineer
