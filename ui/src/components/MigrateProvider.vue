<script setup lang="ts">
import type { Provider } from '@/types'

defineProps<{
  providers: Provider[]
}>()

const emit = defineEmits<{
  (event: 'selectProvider', provider: Provider): void
}>()

const handleSelectProvider = (provider: Provider) => {
  emit('selectProvider', provider)
}
</script>

<template>
  <ul class=":uno: grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
    <li
      v-for="provider in providers"
      :key="provider.name"
      class=":uno: group relative flex cursor-pointer items-center gap-4 border border-border rounded-xl bg-surface p-4 transition-all hover:border-primary hover:shadow-md"
      @click="handleSelectProvider(provider)"
    >
      <div
        class=":uno: h-14 w-14 flex shrink-0 items-center justify-center rounded-lg bg-surface-subtle transition-colors group-hover:bg-primary-soft"
      >
        <img :src="provider.icon" :alt="provider.name" class=":uno: h-8 w-8 object-contain" />
      </div>
      <div class=":uno: min-w-0 flex-1">
        <div class=":uno: flex items-center gap-2">
          <span class=":uno: text-foreground font-semibold">{{ provider.name }}</span>
        </div>
        <p class=":uno: line-clamp-2 mt-0.5 text-sm text-foreground-muted">
          {{ provider.description }}
        </p>
      </div>
    </li>
  </ul>
</template>
