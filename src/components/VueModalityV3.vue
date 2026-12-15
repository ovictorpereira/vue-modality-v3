<template>
  <Teleport :to="teleportTarget" :disabled="!props.teleport">
    <transition name="modal-fade">
      <div
        v-if="isOpen"
        class="vue-modality"
        :class="{ 'vm-centered': props.centered, 'vm-overlay': props.overlay }"
        @click.self="backdrop"
      >
        <div
          ref="dialogRef"
          class="vue-modality-dialog"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="ariaLabelledBy"
          tabindex="-1"
          :style="{ width: props.width }"
          :class="{ margintop: !props.centered }"
        >
          <header v-if="!props.hideHeader">
            <button
              type="button"
              class="vm-close-btn"
              aria-label="Close"
              @click="hide"
            ></button>
            <div
              :id="titleId"
              class="vm-header"
              :class="{ 'vm-header-border': hasHeaderContent }"
            >
              <slot name="header" :hide="hide">
                <span :class="props.titleClass">{{ props.title }}</span>
              </slot>
            </div>
          </header>

          <main
            class="vm-body"
            :class="{
              'vm-text-center': props.error || props.success || props.textCenter,
            }"
          >
            <div class="vm-icon vm-error-icon" v-if="props.error">
              <div class="vm-inner-error-icon"></div>
            </div>

            <div class="vm-icon vm-success-icon" v-if="props.success">
              <div class="vm-inner-success-icon">
                <div class="vm-success-stem"></div>
                <div class="vm-success-kick"></div>
              </div>
            </div>

            <slot></slot>
          </main>

          <footer v-if="!props.hideFooter" class="vm-footer">
            <slot name="footer" :ok="ok" :cancel="cancel" :hide="hide">
              <button
                v-if="!props.hideCancel"
                type="button"
                class="vm-btn vm-cancel-btn"
                :class="props.cancelClass"
                @click.stop="cancel"
                :disabled="props.cancelDisabled || props.okLoading"
              >
                {{ props.cancelTitle }}
              </button>

              <button
                v-if="!props.hideOk"
                type="button"
                class="vm-btn vm-ok-btn"
                :class="[props.okClass, { 'vm-btn-loading': props.okLoading }]"
                @click.stop="ok"
                :disabled="props.okDisabled"
              >
                <span v-if="!props.okLoading">{{ props.okTitle }}</span>
                <div v-if="props.okLoading" class="vm-loader"></div>
              </button>
            </slot>
          </footer>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script lang="ts">
let modalIdCounter = 0;
const openModalStack: string[] = [];
let previousBodyOverflow: string | null = null;
</script>

<script setup lang="ts">
import {
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
  getCurrentInstance,
  useSlots,
} from "vue";

interface Props {
  modelValue?: boolean;
  teleport?: boolean | string;
  width?: string;
  centered?: boolean;
  overlay?: boolean;
  textCenter?: boolean;
  title?: string;
  titleClass?: string;
  hideHeader?: boolean;
  hideFooter?: boolean;
  okTitle?: string;
  okDisabled?: boolean;
  okClass?: string;
  hideOk?: boolean;
  okLoading?: boolean;
  cancelTitle?: string;
  cancelDisabled?: boolean;
  cancelClass?: string;
  hideCancel?: boolean;
  noCloseOnBackdrop?: boolean;
  noCloseOnEsc?: boolean;
  error?: boolean;
  success?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  teleport: false,
  width: "400px",
  centered: false,
  overlay: true,
  textCenter: false,
  title: "Modal",
  titleClass: "",
  hideHeader: false,
  hideFooter: false,
  okTitle: "Ok",
  okDisabled: false,
  okClass: "",
  hideOk: false,
  okLoading: false,
  cancelTitle: "Cancel",
  cancelDisabled: false,
  cancelClass: "",
  hideCancel: false,
  noCloseOnBackdrop: false,
  noCloseOnEsc: false,
  error: false,
  success: false,
});

const emit = defineEmits<{
  (e: "open"): void;
  (e: "hide"): void;
  (e: "ok", event: MouseEvent): void;
  (e: "cancel", event: MouseEvent): void;
  (e: "update:modelValue", value: boolean): void;
}>();

const slots = useSlots();
const instance = getCurrentInstance();

const instanceNumber = ++modalIdCounter;
const modalId = `vm-modal-${instanceNumber}`;
const titleId = `vm-title-${instanceNumber}`;

const dialogRef = ref<HTMLElement | null>(null);
const internalOpened = ref(false);
let previousActiveElement: HTMLElement | null = null;

const isControlled = computed(() => {
  const rawProps = instance?.vnode.props;
  return (
    rawProps != null &&
    ("modelValue" in rawProps || "model-value" in rawProps)
  );
});

const isOpen = computed(() =>
  isControlled.value ? Boolean(props.modelValue) : internalOpened.value
);

const teleportTarget = computed(() =>
  typeof props.teleport === "string" && props.teleport.length > 0
    ? props.teleport
    : "body"
);

const hasHeaderContent = computed(
  () => Boolean(props.title) || Boolean(slots.header)
);

const ariaLabelledBy = computed(() =>
  !props.hideHeader && hasHeaderContent.value ? titleId : undefined
);

const isTopmostModal = () =>
  openModalStack[openModalStack.length - 1] === modalId;

const pushModalStack = () => {
  if (!openModalStack.includes(modalId)) {
    if (openModalStack.length === 0 && typeof document !== "undefined") {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    openModalStack.push(modalId);
  }
};

const popModalStack = () => {
  const idx = openModalStack.indexOf(modalId);
  if (idx !== -1) {
    openModalStack.splice(idx, 1);
    if (openModalStack.length === 0 && typeof document !== "undefined") {
      document.body.style.overflow = previousBodyOverflow ?? "";
      previousBodyOverflow = null;
    }
  }
};

const getFocusableElements = (): HTMLElement[] => {
  if (!dialogRef.value) return [];
  const selector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(",");

  return Array.from(dialogRef.value.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.getClientRects().length > 0
  );
};

const onAfterOpen = async () => {
  if (typeof document !== "undefined") {
    previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  }
  pushModalStack();
  await nextTick();
  if (isOpen.value && dialogRef.value) {
    dialogRef.value.focus({ preventScroll: true });
  }
};

const onAfterClose = () => {
  popModalStack();
  if (previousActiveElement && typeof previousActiveElement.focus === "function") {
    previousActiveElement.focus({ preventScroll: true });
  }
  previousActiveElement = null;
};

watch(isOpen, (val, oldVal) => {
  if (val === oldVal) return;
  if (val) {
    emit("open");
    onAfterOpen();
  } else {
    emit("hide");
    onAfterClose();
  }
});

const handleKeydown = (e: KeyboardEvent) => {
  if (!isOpen.value || !isTopmostModal()) return;

  if (e.key === "Escape") {
    if (!props.noCloseOnEsc) hide();
    return;
  }

  if (e.key === "Tab" && dialogRef.value) {
    const focusable = getFocusableElements();
    if (focusable.length === 0) {
      e.preventDefault();
      dialogRef.value.focus({ preventScroll: true });
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (e.shiftKey) {
      if (active === first || !dialogRef.value.contains(active)) {
        e.preventDefault();
        last.focus();
      }
    } else if (active === last || !dialogRef.value.contains(active)) {
      e.preventDefault();
      first.focus();
    }
  }
};

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);
  if (isOpen.value) {
    onAfterOpen();
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeydown);
  popModalStack();
  previousActiveElement = null;
});

const open = () => {
  if (isOpen.value) return;
  if (!isControlled.value) {
    internalOpened.value = true;
  }
  emit("update:modelValue", true);
};

const hide = () => {
  if (!isOpen.value) return;
  if (!isControlled.value) {
    internalOpened.value = false;
  }
  emit("update:modelValue", false);
};

const backdrop = () => {
  if (!props.noCloseOnBackdrop) hide();
};

const ok = (e: MouseEvent) => {
  if (props.okLoading) return;
  emit("ok", e);
};

const cancel = (e: MouseEvent) => {
  emit("cancel", e);
};

defineExpose({
  open,
  hide,
});
</script>

<style>
@import url("https://fonts.googleapis.com/css?family=Open+Sans&display=swap");

:root {
  --vm-bg: #ffffff;
  --vm-text: #555;
  --vm-border: #e9e9e9;
  --vm-overlay: rgba(0, 0, 0, 0.3);

  --vm-ok: #2a6ec3;
  --vm-cancel: #6b7280;
}

.dark {
  --vm-bg: #1f2937;
  --vm-text: #e5e7eb;
  --vm-border: #374151;
  --vm-overlay: rgba(0, 0, 0, 0.7);

  --vm-ok: #2563eb;
  --vm-cancel: #4b5563;
}

.vue-modality {
  font-family: "Open Sans", sans-serif;
  color: var(--vm-text);
  font-size: 14px;
  line-height: 1.42857143;
  position: fixed;
  height: 100%;
  width: 100%;
  overflow: auto;
  top: 0;
  left: 0;
  display: flex;
  z-index: 9999;
  justify-content: center;
}

@media (max-width: 660px) {
  .vue-modality-dialog {
    width: 96% !important;
    height: 98% !important;
  }
}

.vue-modality-dialog {
  position: absolute;
  min-height: 100px;
  max-height: 100vh;
  overflow: auto;
  background: var(--vm-bg);
  border-radius: 3px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  padding: 12px 15px;
  display: flex;
  flex-direction: column;
}

.vue-modality-dialog:focus {
  outline: none;
}

.vm-overlay {
  background: var(--vm-overlay);
}

.vm-centered {
  align-items: center;
}

.vm-close-btn {
  position: absolute;
  cursor: pointer;
  top: 16px;
  right: 16px;
  width: 16px;
  height: 16px;
  z-index: 9999;
  opacity: 0.6;
  background: transparent;
  border: 0;
  padding: 0;
}

.vm-close-btn:hover {
  opacity: 1;
}

.vm-close-btn:before,
.vm-close-btn:after {
  position: absolute;
  content: "";
  height: 2px;
  width: 100%;
  top: 50%;
  left: 0;
  margin-top: -1px;
  background: var(--vm-text);
  border-radius: 100%;
}

.vm-close-btn:before {
  transform: rotate(45deg);
}

.vm-close-btn:after {
  transform: rotate(-45deg);
}

.vm-btn-loading {
  opacity: 0.6;
  cursor: default !important;
}

.vm-header {
  font-weight: bold;
  font-size: 16px;
  padding-bottom: 10px;
}

.vm-header-border {
  border-bottom: 1px solid var(--vm-border);
}

.vm-body {
  padding: 16px 0;
  flex: 1;
  /* flex-direction: column;
    display: flex; */
}

/* .vm-body-content-center {
    justify-content: center;
} */

.vm-footer {
  border-top: 1px solid var(--vm-border);
  padding: 13px 0 0 0;
  display: flex;
  justify-content: flex-end;
}

.vm-btn {
  padding: 0.3rem 0.75rem;
  border-radius: 2px;
  text-align: center;
  text-decoration: none;
  display: inline-block;
  margin-left: 6px;
  border: 0;
  transition: all 0.4s ease;
  cursor: pointer;
  font: inherit !important;
}

.vm-btn:hover {
  opacity: 0.6;
}

.vm-btn:disabled {
  background: #c1c1c1;
  cursor: default;
}

.vm-btn:disabled:hover {
  opacity: 1;
}

.vm-ok-btn {
  margin-left: 6px;
  border: 0;
  background-color: var(--vm-ok);
  color: white;
}

.vm-cancel-btn {
  background-color: var(--vm-cancel);
  color: white;
}

.vm-text-center {
  text-align: center;
}

.margintop {
  margin-top: 10px;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.5s ease;
}

.vm-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #fff;
  position: relative;
  overflow: hidden;
  display: block;
  margin: 0 auto;
  box-sizing: border-box;
}

.vm-error-icon {
  border: 4px solid #e06565;
  margin-bottom: 12px;
  color: #e06565;
}

.vm-inner-error-icon:after {
  position: relative;
  display: inline-block;
  content: "\D7";
  left: 1px;
  bottom: 24px;
  font-size: 68px;
  animation-name: jump;
  animation-duration: 0.9s;
}

@keyframes jump {
  0% {
    bottom: 24px;
  }

  40% {
    bottom: 36px;
  }

  60% {
    bottom: 24px;
  }

  80% {
    bottom: 30px;
  }

  100% {
    bottom: 24px;
  }
}

.vm-success-icon {
  border: 4px solid #29af18;
  margin-bottom: 12px;
}

.vm-inner-success-icon {
  display: inline-block;
  width: 40px;
  height: 40px;
  transform: rotate(45deg);
}

.vm-success-stem {
  position: absolute;
  width: 4px;
  height: 32px;
  background-color: #29af18;
  left: 30px;
  top: 7px;
  border-radius: 2px;
  animation-name: stem;
  animation-duration: 0.4s;
}

@keyframes stem {
  0% {
    height: 0px;
    top: 32px;
  }

  49% {
    height: 0px;
    top: 32px;
  }

  100% {
    height: 32px;
    top: 7px;
  }
}

.vm-success-kick {
  position: absolute;
  width: 18px;
  height: 4px;
  background-color: #29af18;
  left: 15px;
  top: 36px;
  border-radius: 2px;
  animation-name: kick;
  animation-duration: 1s;
}

@keyframes kick {
  0% {
    width: 3px;
  }

  48% {
    width: 18px;
  }

  100% {
    width: 18px;
  }
}

.vm-loader {
  border: 2px solid transparent;
  border-top: 2px solid #f9f9f9;
  border-right: 2px solid #f9f9f9;
  border-bottom: 2px solid #f9f9f9;
  border-radius: 50%;
  width: 14px;
  height: 14px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}
</style>
