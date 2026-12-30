<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{ title: string, lede?: string, back?: { to: RouteLocationRaw, label: string }, centered?: boolean }>()
</script>

<template>
  <header class="page-hero" :class="{ centered, 'has-back': back }">
    <HexShape class="hex" />
    <BackLink v-if="back" v-bind="back" data-still class="back" />
    <div class="content">
      <slot name="mark" />
      <h1 class="title">
        {{ title }}
      </h1>
      <p v-if="lede" class="lede">
        {{ lede }}
      </p>
      <slot />
    </div>
  </header>
</template>

<style scoped>
.page-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 40px var(--catalog-gutter) calc(var(--catalog-sheet-overlap) + 32px);
  overflow: clip;
  background: var(--catalog-navy);
  color: #ffffff;
}

.has-back {
  padding-top: 16px;
}

.hex {
  position: absolute;
  top: 50%;
  right: -90px;
  width: 340px;
  color: rgb(98 189 245 / 0.09);
  transform: translateY(-50%);
}

.back {
  position: relative;
  background: rgb(255 255 255 / 0.15);
  color: #ffffff;
}

.back:hover {
  background: rgb(255 255 255 / 0.25);
}

.content {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

.title {
  max-width: 18ch;
  margin: 0;
  color: #ffffff;
  font-size: 36px;
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.lede {
  max-width: 60ch;
  margin: 0;
  color: rgb(255 255 255 / 0.8);
  font-size: 16px;
  line-height: 1.5;
}

.centered .hex {
  right: 50%;
  width: 560px;
  transform: translate(50%, -50%);
}

.centered .content {
  align-items: center;
  text-align: center;
}

.centered .lede {
  max-width: 44ch;
  text-wrap: balance;
}

@media (min-width: 1024px) {
  .page-hero {
    gap: 32px;
    padding-block: 72px calc(var(--catalog-sheet-overlap) + 56px);
  }

  .has-back {
    padding-top: 24px;
  }

  .content {
    gap: 20px;
  }

  .hex {
    right: calc(var(--catalog-gutter) - 60px);
    width: 520px;
  }

  .centered .hex {
    width: 760px;
  }

  .title {
    font-size: clamp(40px, 4vw, 60px);
    line-height: 1;
  }

  .lede {
    font-size: 20px;
  }
}
</style>
