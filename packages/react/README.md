# TinyMotion pull cords for React

Copy the file for the cord you want into your project. Each file has one default export and only requires React with hooks. No additional animation package or network access is needed.

```jsx
import PullCord from './ButterflyEffect.jsx'

export default function App() {
  return (
    <>
      <PullCord side="right" top={0} offset={16} width={144} />
      <main>Pull the butterfly or tap it to change themes.</main>
    </>
  )
}
```

Include theme rules in your site's stylesheet.

```css
html { background: #fafaf8; color: #141414; }
html.dark { background: #0e0e10; color: #ededed; color-scheme: dark; }
body { background: inherit; color: inherit; }
```

The component reads the root dark class and data-theme on mount and updates both on a pull. Pass onThemeChange to receive "dark" or "light" and persist it in your own theme provider. Mount one cord near the page root outside transformed containers. Set side to "left" or "right". Top, offset and width are in pixels. Reserve space for the handle near your navigation.

For Gravity Reversal and Reality Glitch, set data-fx-item on elements that should move. Embedded mirrors approximate the host page with visible headings and text. They do not capture photos, frames or form fields.

For custom colors, timing and physics, open Customize in TinyMotion and select Get code → React. The downloaded PullCord.jsx includes your changes. Keyboard users can press Enter or Space to toggle, or Escape to cancel a drag. Reduced motion skips the animation.

## Page transitions

The pull uses a same-document View Transition to reveal your theme along the selected cord’s outline. The old page remains underneath. The animated surface is transparent and ignores pointer input. Apply your new theme synchronously when the component calls onThemeChange. Starting a second view transition in that callback can interrupt the reveal.

Browsers without the View Transitions API or CSS path clipping switch themes in place and retain the local pendant animation. Users who request reduced motion get an immediate switch. For a site with a strict content security policy, test the component with your policy before release because the generated page animation uses a temporary inline stylesheet.

## Next.js

The exported component is a client component. Import it into app/layout.jsx and render it inside the body. In a client wrapper, pass your provider's setter to onThemeChange. External updates to data-theme on html are followed automatically for light and dark. Providers with private theme state need the callback or an adapter.

Use Atelier → Motion Mixer to customize a two-layer sequence. Choose Get code → React to export the edited sequence as a single file. The separate Mixes download includes examples.
