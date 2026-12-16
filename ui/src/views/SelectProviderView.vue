<script setup lang="ts">
import MigrateProvider from '@/components/MigrateProvider.vue'
import { providerItems } from '@/modules/index'
import type { Provider } from '@/types'
import { VCard, VPageHeader } from '@halo-dev/components'
import { useRouter } from 'vue-router'
import SolarTransferHorizontalBoldDuotone from '~icons/solar/transfer-horizontal-bold-duotone'

const router = useRouter()

const handleSelectProvider = (provider: Provider) => {
  router.push({
    name: 'MigrateExecute',
    query: { provider: provider.name }
  })
}
</script>

<template>
  <VPageHeader title="迁移">
    <template #icon>
      <SolarTransferHorizontalBoldDuotone class=":uno: mr-2 self-center" />
    </template>
  </VPageHeader>

  <div class=":uno: m-4">
    <div class=":uno: mx-auto max-w-5xl space-y-6">
      <div class=":uno: text-center">
        <h1 class=":uno: text-2xl text-foreground font-bold">选择迁移平台</h1>
        <p class=":uno: mx-auto mt-2 max-w-lg text-foreground-muted">
          选择你要从哪个平台迁移数据到 Halo。支持 Halo 1.x、WordPress、Typecho 等主流博客平台。
        </p>
      </div>

      <VCard body-class="p-6">
        <MigrateProvider :providers="providerItems" @selectProvider="handleSelectProvider" />
      </VCard>

      <div class=":uno: flex justify-center gap-8 text-sm">
        <div class=":uno: flex items-center gap-2 whitespace-nowrap text-foreground font-medium">
          <span
            class=":uno: h-6 w-6 flex items-center justify-center rounded-full bg-primary text-xs text-primary-foreground font-medium"
            >1</span
          >
          <span>选择平台</span>
        </div>
        <div class=":uno: w-8 self-center border-t border-border-strong border-dashed" />
        <div
          class=":uno: flex items-center gap-2 whitespace-nowrap text-foreground-subtle font-medium"
        >
          <span
            class=":uno: h-6 w-6 flex items-center justify-center rounded-full bg-surface-muted text-xs"
            >2</span
          >
          <span>上传数据</span>
        </div>
        <div class=":uno: w-8 self-center border-t border-border-strong border-dashed" />
        <div
          class=":uno: flex items-center gap-2 whitespace-nowrap text-foreground-subtle font-medium"
        >
          <span
            class=":uno: h-6 w-6 flex items-center justify-center rounded-full bg-surface-muted text-xs"
            >3</span
          >
          <span>开始迁移</span>
        </div>
      </div>
    </div>
  </div>
</template>
