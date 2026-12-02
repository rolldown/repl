<script lang="ts" setup>
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import Loading from '~/components/Loading.vue'
import { loadMonaco } from '~/monaco'
import { getSharedMonacoOptions } from '~/utils/monaco'
import type * as Monaco from 'monaco-editor'
import type { MonacoLanguage } from '~/composables/source-file'

const modelValue = defineModel<string>({ default: '' })
const props = withDefaults(
  defineProps<{
    language?: MonacoLanguage
    /** File name of a source file. Without it the editor owns its model. */
    path?: string
    readonly?: boolean
  }>(),
  {
    language: () => 'plaintext',
    path: undefined,
  },
)

const isLoading = ref(true)
const editorElement = useTemplateRef<HTMLDivElement>('editorElement')

let editor: Monaco.editor.IStandaloneCodeEditor | undefined
let ownModel: Monaco.editor.ITextModel | undefined
let isUnmounted = false

const options = computed(() => ({
  ...getSharedMonacoOptions(),
  fontSize: 13,
  fontLigatures: true,
  readOnly: props.readonly,
}))
watch(options, () => editor?.updateOptions(options.value))

watch(modelValue, () => {
  const model = editor?.getModel()
  if (model && model.getValue() !== modelValue.value) {
    model.setValue(modelValue.value)
  }
})

onMounted(async () => {
  const monaco = await loadMonaco()
  if (isUnmounted) return

  const getModel = () =>
    props.path
      ? monaco.ensureFileModel(props.path, modelValue.value)
      : (ownModel ||= monaco.editor.createModel(
          modelValue.value,
          props.language,
        ))

  editor = monaco.editor.create(editorElement.value!, {
    ...options.value,
    model: getModel(),
  })
  editor.onDidChangeModelContent(() => {
    modelValue.value = editor!.getValue()
  })
  watch(
    () => props.path,
    () => editor!.setModel(getModel()),
  )
  isLoading.value = false
})

onBeforeUnmount(() => {
  isUnmounted = true
  editor?.dispose()
  ownModel?.dispose()
})
</script>

<template>
  <div ref="editorElement">
    <Loading v-if="isLoading" />
  </div>
</template>
