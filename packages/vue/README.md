# TinyMotion for Vue 3

Copy one component into your Vue app and render it near the root.

```vue
<script setup>
import PullCord from './ButterflyEffect.vue'
</script>

<template>
  <PullCord side="right" :offset="16" :top="0" :width="144" />
</template>

<style>
html { background: #fafaf8; color: #141414 }
html.dark { background: #0e0e10; color: #ededed; color-scheme: dark }
</style>
```

The component updates the dark class and data-theme on the root element. It follows external changes to data-theme when the value is light or dark. For custom state management, bind @theme-change to your theme setter. The event carries the new theme name. Do not start a second view transition from that handler.

Use Atelier → Motion Mixer to customize a two-layer sequence. Choose Get code → Vue to export the edited sequence as one Vue 3 component. The separate Mixes download includes examples.
