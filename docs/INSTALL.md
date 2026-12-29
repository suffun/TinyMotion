# Install a TinyMotion cord

For a customized cord, open **Get code**, choose your framework and use **Download** or **Copy code**. These include editor settings and any connected button. The local command generates the original preset.

## Generate one file

Run one command from the extracted TinyMotion folder with Node.js. Adjust the project folder first. No network or package installation is needed. The command creates missing folders, leaves existing files untouched and prints a matching example.

| Target | Command | Where to use it |
| --- | --- | --- |
| React | `node install.mjs butterfly react --dir ../my-app/src` | Beside App.jsx |
| Next.js App Router | `node install.mjs dragon next --dir ../my-app/app` | Beside layout.jsx |
| Vue 3 | `node install.mjs water vue --dir ../my-app/src` | Beside App.vue |
| HTML | `node install.mjs mirror html` | Paste the contents of pull-cord-snippet.html before `</body>` |
| Offline demo | `node install.mjs ember demo` | Open `examples/pull-cords/Pull-Cord.html` in a browser |

Use `node install.mjs --list` to see handles. Append `--dry-run` to preview a command. For a custom filename, use a file path in place of `--dir`, as in `node install.mjs water vue ../my-app/src/Water.vue`.

## Mount once

Merge the example into your existing app, keeping its content.

**React** in App.jsx

```jsx
import PullCord from './PullCord.jsx'

export default function App() {
  return <PullCord onThemeChange={theme => console.log(theme)} />
}
```

**Next.js** in app/layout.jsx. Keep the client directive in PullCord.jsx.

```jsx
import PullCord from './PullCord.jsx'

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}<PullCord /></body></html>
}
```

**Vue 3** in App.vue

```vue
<script setup>
import PullCord from './PullCord.vue'
const onTheme = theme => console.log(theme)
</script>

<template>
  <PullCord @theme-change="onTheme" />
</template>
```

## Check the theme

For HTML and framework apps, try these global styles if your site has no dark theme yet.

```css
html { background: #fafafa; color: #141414; }
html.dark { background: #141414; color: #fafafa; }
```

Tab to the cord and press Space. Check that the page changes color and the root element switches its `data-theme` between `light` and `dark`. Press Space again to switch back.
