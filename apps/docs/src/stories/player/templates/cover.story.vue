<template>
  <Story title="Player/Templates/Cover" auto-props-disabled>
    <podlove-web-player
      episode="/podcast/episode.json"
      config="/podcast/config.json"
      variant="cover"
    ></podlove-web-player>
  </Story>
</template>
<script setup lang="ts">
import '@podlove/player';
</script>
