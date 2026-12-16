<script setup lang="ts">
import type { MigrateTaskGroup, MigrateTaskItem, MigrateTaskState } from '@/types'
import { VButton, VTag } from '@halo-dev/components'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  taskGroups: MigrateTaskGroup[]
  loading: boolean
}>()

const emit = defineEmits<{
  (event: 'retry', task: MigrateTaskItem): void
}>()

const filterType = ref<string>('all')
const filterStatus = ref<MigrateTaskState | 'all'>('all')

const allTasks = computed(() => props.taskGroups.flatMap((g) => g.tasks))

const typeOptions = computed(() => {
  const options: { label: string; value: string }[] = [{ label: '全部类型', value: 'all' }]
  const seen = new Set<string>(['all'])
  props.taskGroups.forEach((g) => {
    if (!seen.has(g.key)) {
      seen.add(g.key)
      options.push({ label: g.label, value: g.key })
    }
  })
  return options
})

const filteredTasks = computed(() => {
  return allTasks.value.filter((task) => {
    const matchType =
      filterType.value === 'all' ||
      task.type === filterType.value ||
      getGroupKey(task.type) === filterType.value
    const matchStatus = filterStatus.value === 'all' || task.status === filterStatus.value
    return matchType && matchStatus
  })
})

function getGroupKey(taskType: string): string {
  for (const g of props.taskGroups) {
    if (g.tasks.some((t) => t.type === taskType)) {
      return g.key
    }
  }
  return taskType
}

const globalStats = computed(() => {
  const total = allTasks.value.length
  const success = allTasks.value.filter((t) => t.status === 'success').length
  const failed = allTasks.value.filter((t) => t.status === 'failed').length
  const pending = allTasks.value.filter((t) => t.status === 'pending').length
  const running = allTasks.value.filter((t) => t.status === 'running').length
  return { total, success, failed, pending, running }
})

const typeLabelMap: Record<string, string> = {
  tag: '标签',
  category: '分类',
  post: '文章',
  page: '页面',
  moment: '日志',
  journal: '日志',
  comment: '评论',
  reply: '回复',
  attachment: '附件',
  link: '链接',
  linkGroup: '链接分组',
  photo: '图库',
  photoGroup: '图库分组',
  menu: '菜单',
  menuItem: '菜单项',
  counter: '统计'
}

type StatusColor = 'neutral' | 'info' | 'success' | 'danger'

const statusMeta: Record<MigrateTaskState, { label: string; color: StatusColor; bar: string }> = {
  pending: {
    label: '等待中',
    color: 'neutral',
    bar: 'bg-border'
  },
  running: {
    label: '执行中',
    color: 'info',
    bar: 'bg-info animate-pulse'
  },
  success: {
    label: '成功',
    color: 'success',
    bar: 'bg-success'
  },
  failed: {
    label: '失败',
    color: 'danger',
    bar: 'bg-danger'
  }
}

const handleRetry = (task: MigrateTaskItem) => {
  emit('retry', task)
}

const containerRef = ref<HTMLDivElement | null>(null)
const rowHeight = 56

const virtualizer = useVirtualizer(
  computed(() => ({
    count: filteredTasks.value.length,
    getScrollElement: () => containerRef.value,
    estimateSize: () => rowHeight,
    overscan: 5
  }))
)

const virtualItems = computed(() => virtualizer.value.getVirtualItems())
const totalSize = computed(() => virtualizer.value.getTotalSize())

watch(
  () => filteredTasks.value.length,
  () => {
    virtualizer.value.measure()
  }
)
</script>

<template>
  <div class=":uno: space-y-4">
    <!-- 统计卡片 -->
    <div v-if="globalStats.total > 0" class=":uno: grid grid-cols-2 gap-3 md:grid-cols-4">
      <div class=":uno: rounded-lg bg-surface-subtle p-3 text-center">
        <div class=":uno: text-2xl text-foreground font-bold">{{ globalStats.total }}</div>
        <div class=":uno: text-xs text-foreground-muted">总任务</div>
      </div>
      <div class=":uno: rounded-lg bg-success-soft p-3 text-center">
        <div class=":uno: text-2xl text-success-strong font-bold">{{ globalStats.success }}</div>
        <div class=":uno: text-xs text-success-strong">成功</div>
      </div>
      <div class=":uno: rounded-lg bg-danger-soft p-3 text-center">
        <div class=":uno: text-2xl text-danger-strong font-bold">{{ globalStats.failed }}</div>
        <div class=":uno: text-xs text-danger-strong">失败</div>
      </div>
      <div class=":uno: rounded-lg bg-info-soft p-3 text-center">
        <div class=":uno: text-2xl text-info-strong font-bold">
          {{ globalStats.running + globalStats.pending }}
        </div>
        <div class=":uno: text-xs text-info-strong">待执行</div>
      </div>
    </div>

    <!-- 筛选器 -->
    <div
      class=":uno: flex flex-wrap items-end gap-3 border border-border rounded-lg bg-surface-subtle p-3"
    >
      <FormKit v-model="filterType" type="select" label="数据类型" :options="typeOptions" />
      <FormKit
        v-model="filterStatus"
        type="select"
        label="任务状态"
        :options="[
          { label: '全部状态', value: 'all' },
          { label: '等待中', value: 'pending' },
          { label: '执行中', value: 'running' },
          { label: '成功', value: 'success' },
          { label: '失败', value: 'failed' }
        ]"
      />
      <div class=":uno: ml-auto text-sm text-foreground-muted">
        显示 {{ filteredTasks.length }} 个
      </div>
    </div>

    <!-- 虚拟列表 -->
    <div ref="containerRef" class=":uno: h-80 overflow-auto border border-border rounded-lg">
      <!-- 表头 -->
      <div
        class=":uno: sticky top-0 z-10 flex items-center border-b border-border bg-surface-subtle px-4 py-2 text-xs text-foreground-secondary font-semibold"
      >
        <div class=":uno: flex-1">任务名称</div>
        <div class=":uno: w-24 text-center">状态</div>
        <div class=":uno: w-24 text-center">类型</div>
        <div class=":uno: w-20 text-right">操作</div>
      </div>

      <div :style="{ height: `${totalSize}px`, width: '100%', position: 'relative' }">
        <div
          v-for="virtualRow in virtualItems"
          :key="String(virtualRow.key)"
          class=":uno: absolute left-0 w-full border-b border-border px-4"
          :class="{
            ':uno: bg-danger-soft': filteredTasks[virtualRow.index]?.status === 'failed',
            ':uno: hover:bg-surface-hover': filteredTasks[virtualRow.index]?.status !== 'failed'
          }"
          :style="{
            height: `${rowHeight}px`,
            transform: `translateY(${virtualRow.start}px)`
          }"
        >
          <div v-if="filteredTasks[virtualRow.index]" class=":uno: h-full flex items-center gap-3">
            <div
              class=":uno: h-8 w-1.5 flex-shrink-0 rounded-full"
              :class="statusMeta[filteredTasks[virtualRow.index].status].bar"
            />
            <div class=":uno: min-w-0 flex-1">
              <div class=":uno: truncate text-sm text-foreground font-medium">
                {{ filteredTasks[virtualRow.index].label }}
              </div>
              <p
                v-if="
                  filteredTasks[virtualRow.index].status === 'failed' &&
                  filteredTasks[virtualRow.index].error
                "
                class=":uno: mt-0.5 truncate text-xs text-danger-strong"
              >
                {{ filteredTasks[virtualRow.index].error }}
              </p>
            </div>

            <div class=":uno: w-24 px-2 text-center">
              <VTag
                :color="statusMeta[filteredTasks[virtualRow.index].status].color"
                variant="soft"
                size="sm"
                dot
                rounded
              >
                {{ statusMeta[filteredTasks[virtualRow.index].status].label }}
              </VTag>
            </div>

            <div class=":uno: w-24 px-2 text-center">
              <VTag size="sm" class=":uno: !px-2 !py-0.5">{{
                typeLabelMap[filteredTasks[virtualRow.index].type] ||
                filteredTasks[virtualRow.index].type
              }}</VTag>
            </div>

            <div class=":uno: w-20 px-2 text-right">
              <VButton
                v-if="filteredTasks[virtualRow.index].status === 'failed'"
                size="sm"
                :disabled="loading"
                @click="handleRetry(filteredTasks[virtualRow.index])"
              >
                重试
              </VButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
