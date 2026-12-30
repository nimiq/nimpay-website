<script setup lang="ts">
defineProps<{ name: keyof typeof PATHS }>()

const PATHS = {
  back: 'M14.5 5.5 8 12l6.5 6.5',
  next: 'M9.5 5.5 16 12l-6.5 6.5',
  down: 'm6 9.5 6 6 6-6',
  search: 'M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6ZM15.8 15.8 20 20',
  info: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 11v5M12 7.8v.1',
  share: 'M12 14.5v-11m0 0L8 7.4m4-3.9 4 3.9M7.5 10.5H6.8A1.8 1.8 0 0 0 5 12.3v6.4a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8v-6.4a1.8 1.8 0 0 0-1.8-1.8h-.7',
  check: 'm5.5 12.5 4.3 4.3 8.7-9.3',
  close: 'm6.5 6.5 11 11m0-11-11 11',
  clock: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2',
  grid: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
  sort: 'M8 4.5v15M4.5 16 8 19.5l3.5-3.5M16 19.5v-15M12.5 8 16 4.5 19.5 8',
  filter: 'M4 7h16M7 12h10M10 17h4',
  external: 'M8 16 16.5 7.5M9 7h8v8',
  pause: 'M9 6.5v11M15 6.5v11',
  play: 'm8.5 6 9 6-9 6Z',
  menu: 'M4.5 7.5h15M4.5 12h15M4.5 16.5h15',
  plus: 'M12 5.5v13M5.5 12h13',
  lock: 'M6.8 10.8h10.4a1.8 1.8 0 0 1 1.8 1.8v5.6a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 18.2v-5.6a1.8 1.8 0 0 1 1.8-1.8ZM8.2 10.8V8a3.8 3.8 0 0 1 7.6 0v2.8',
  trophy: 'M8 4.5h8v5.7a4 4 0 0 1-8 0V4.5ZM8 6.3H5v1.4a3 3 0 0 0 3 3M16 6.3h3v1.4a3 3 0 0 1-3 3M12 14.2v3M8.8 19.5h6.4',
} as const

</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-[1em] w-[1em] shrink-0" aria-hidden="true">
    <path :d="PATHS[name]" />
  </svg>
</template>
