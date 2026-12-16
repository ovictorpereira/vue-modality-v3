# vue-modality-v3

A lightweight, accessible, and customizable modal component for **Vue 3** with TypeScript support, minimizable windows, focus management, and built-in dark mode.

[![npm version](https://img.shields.io/npm/v/vue-modality-v3.svg)](https://www.npmjs.com/package/vue-modality-v3)
[![license](https://img.shields.io/npm/l/vue-modality-v3.svg)](./package.json)
[![Vue 3](https://img.shields.io/badge/Vue-3.x-42b883.svg)](https://vuejs.org/)

🔗 **[Live Demo](https://ovictorpereira.github.io/vue-modality-v3/)**

---

## Features

- **Flexible control**: Use imperatively via template `ref` (`open()`, `hide()`, `minimize()`, `restore()`) or reactively with `v-model` and `v-model:minimized`.
- **Minimizable & dockable**: Dock modals to the bottom-right corner with a window icon and title while preserving body state; multiple minimized modals stack automatically without overlapping.
- **Accessible out of the box**: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trapping (`Tab` / `Shift+Tab`), focus restoration on close, `Esc` key handling, and body scroll locking.
- **Stacked modals support**: Open nested modals safely — `Esc` and focus trapping always target only the topmost expanded modal.
- **Built-in presets**: Animated `success` and `error` status icons plus `ok-loading` spinner state for async actions.
- **Customizable**: Scoped `#header` and `#footer` slots, optional `Teleport` support, and CSS custom properties with `.dark` theme support.
- **TypeScript ready**: Ships with `.d.ts` type definitions.

---

## Table of Contents

- [Installation](#installation)
- [Usage Examples](#usage-examples)
  - [1. Imperative Control (`ref`)](#1-imperative-control-ref)
  - [2. Reactive Control (`v-model`)](#2-reactive-control-v-model)
  - [3. Minimizable Modal (`minimizable` & `v-model:minimized`)](#3-minimizable-modal-minimizable--v-modelminimized)
  - [4. Async Action with Loading State (`ok-loading`)](#4-async-action-with-loading-state-ok-loading)
  - [5. Status Modals (`success` & `error`)](#5-status-modals-success--error)
  - [6. Custom Header & Footer Slots + Teleport](#6-custom-header--footer-slots--teleport)
  - [7. Strict Confirmation (Disable Backdrop & Esc Close)](#7-strict-confirmation-disable-backdrop--esc-close)
- [Theming & Dark Mode](#theming--dark-mode)
- [API Reference](#api-reference)
  - [Props](#props)
  - [Events](#events)
  - [Exposed Methods](#exposed-methods)
  - [Slots](#slots)
- [Development](#development)
- [License](#license)

---

## Installation

```bash
npm install vue-modality-v3
```

### Global Registration

```ts
import { createApp } from "vue";
import App from "./App.vue";

import VueModalityV3 from "vue-modality-v3";
import "vue-modality-v3/dist/style.css";

createApp(App)
  .use(VueModalityV3) // Registers <VueModalityV3> / <vue-modality-v3> globally
  .mount("#app");
```

### Local Registration

```vue
<script setup lang="ts">
import VueModalityV3 from "vue-modality-v3";
import "vue-modality-v3/dist/style.css";
</script>
```

> **Note:** Make sure to import `vue-modality-v3/dist/style.css` once in your application so the modal, animations, and minimized dock styles are loaded.

---

## Usage Examples

### 1. Imperative Control (`ref`)

Ideal when you want to trigger `.open()` and `.hide()` directly without creating extra reactive booleans.

```vue
<template>
  <button type="button" @click="modalRef?.open()">Open Modal</button>

  <VueModalityV3
    ref="modalRef"
    title="Edit Profile"
    centered
    @ok="handleSave"
    @cancel="modalRef?.hide()"
  >
    <p>Update your account details below.</p>
  </VueModalityV3>
</template>

<script setup lang="ts">
import { ref } from "vue";
import VueModalityV3 from "vue-modality-v3";
import "vue-modality-v3/dist/style.css";

const modalRef = ref<InstanceType<typeof VueModalityV3> | null>(null);

const handleSave = () => {
  // Perform action, then close
  modalRef.value?.hide();
};
</script>
```

---

### 2. Reactive Control (`v-model`)

Control visibility declaratively using `v-model`.

```vue
<template>
  <button type="button" @click="isOpen = true">Open with v-model</button>

  <VueModalityV3
    v-model="isOpen"
    title="Confirm Action"
    width="420px"
    centered
    @ok="onConfirm"
    @cancel="isOpen = false"
  >
    <p>Are you sure you want to continue?</p>
  </VueModalityV3>
</template>

<script setup lang="ts">
import { ref } from "vue";
import VueModalityV3 from "vue-modality-v3";

const isOpen = ref(false);

const onConfirm = () => {
  isOpen.value = false;
};
</script>
```

---

### 3. Minimizable Modal (`minimizable` & `v-model:minimized`)

Enabling `minimizable` adds a minimize button to the header. When minimized, the dialog is hidden without unmounting its content (keeping form inputs intact) and docks as a compact bar in the bottom-right corner. Multiple minimized modals automatically stack vertically.

```vue
<template>
  <button type="button" @click="draftModal?.open()">Compose Message</button>

  <VueModalityV3
    ref="draftModal"
    v-model:minimized="isMinimized"
    title="New Message"
    minimizable
    centered
    ok-title="Send"
    @minimize="console.log('Modal minimized')"
    @restore="console.log('Modal restored')"
    @ok="sendMessage"
    @cancel="draftModal?.hide()"
  >
    <p>Minimize this window and keep browsing — your draft stays preserved.</p>
    <textarea
      v-model="message"
      rows="4"
      placeholder="Write your message..."
      style="width: 100%; box-sizing: border-box;"
    />
  </VueModalityV3>
</template>

<script setup lang="ts">
import { ref } from "vue";
import VueModalityV3 from "vue-modality-v3";

const draftModal = ref<InstanceType<typeof VueModalityV3> | null>(null);
const isMinimized = ref(false);
const message = ref("");

const sendMessage = () => {
  console.log("Sending:", message.value);
  message.value = "";
  draftModal.value?.hide();
};
</script>
```

---

### 4. Async Action with Loading State (`ok-loading`)

Use `ok-loading` to show a spinner in the OK button and automatically prevent duplicate clicks or canceling while an asynchronous task is in flight.

```vue
<template>
  <button type="button" @click="asyncModal?.open()">Save Settings</button>

  <VueModalityV3
    ref="asyncModal"
    title="Save Changes"
    centered
    ok-title="Save"
    :ok-loading="isSaving"
    @ok="handleAsyncSave"
    @cancel="asyncModal?.hide()"
  >
    <p>Click <strong>Save</strong> to simulate an API request.</p>
  </VueModalityV3>
</template>

<script setup lang="ts">
import { ref } from "vue";
import VueModalityV3 from "vue-modality-v3";

const asyncModal = ref<InstanceType<typeof VueModalityV3> | null>(null);
const isSaving = ref(false);

const handleAsyncSave = async () => {
  isSaving.value = true;
  try {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    asyncModal.value?.hide();
  } finally {
    isSaving.value = false;
  }
};
</script>
```

---

### 5. Status Modals (`success` & `error`)

Display built-in animated feedback icons with centered text.

```vue
<template>
  <button type="button" @click="successModal?.open()">Show Success</button>
  <button type="button" @click="errorModal?.open()">Show Error</button>

  <VueModalityV3
    ref="successModal"
    title="Payment Confirmed"
    success
    centered
    hide-cancel
    ok-title="Done"
    @ok="successModal?.hide()"
  >
    <p>Your order has been processed successfully.</p>
  </VueModalityV3>

  <VueModalityV3
    ref="errorModal"
    title="Operation Failed"
    error
    centered
    hide-cancel
    ok-title="Close"
    @ok="errorModal?.hide()"
  >
    <p>Unable to complete the request. Please try again.</p>
  </VueModalityV3>
</template>

<script setup lang="ts">
import { ref } from "vue";
import VueModalityV3 from "vue-modality-v3";

const successModal = ref<InstanceType<typeof VueModalityV3> | null>(null);
const errorModal = ref<InstanceType<typeof VueModalityV3> | null>(null);
</script>
```

---

### 6. Custom Header & Footer Slots + Teleport

Customize the header and footer using scoped slot props (`{ hide, minimize }` and `{ ok, cancel, hide }`), and use `teleport` to mount the modal directly under `body` (or any CSS selector like `#modals`).

```vue
<template>
  <button type="button" @click="customModal?.open()">Open Custom Modal</button>

  <VueModalityV3
    ref="customModal"
    teleport
    centered
    width="480px"
    @ok="onConfirm"
    @cancel="customModal?.hide()"
  >
    <template #header="{ minimize }">
      <div style="display: flex; align-items: center; gap: 8px;">
        <span>✨ Custom Header</span>
        <button type="button" @click="minimize()">Minimize</button>
      </div>
    </template>

    <p>This modal is teleported to <code>body</code> with custom slots.</p>

    <template #footer="{ ok, cancel }">
      <button type="button" @click="cancel($event)">Go Back</button>
      <button type="button" @click="ok($event)">Confirm</button>
    </template>
  </VueModalityV3>
</template>

<script setup lang="ts">
import { ref } from "vue";
import VueModalityV3 from "vue-modality-v3";

const customModal = ref<InstanceType<typeof VueModalityV3> | null>(null);

const onConfirm = () => {
  customModal.value?.hide();
};
</script>
```

---

### 7. Strict Confirmation (Disable Backdrop & Esc Close)

Force the user to choose an explicit action button when closing.

```vue
<template>
  <VueModalityV3
    v-model="mustConfirm"
    title="Terms Update"
    centered
    no-close-on-backdrop
    no-close-on-esc
    hide-cancel
    ok-title="I Accept"
    @ok="mustConfirm = false"
  >
    <p>Please review and accept the updated terms to proceed.</p>
  </VueModalityV3>
</template>
```

---

## Theming & Dark Mode

`vue-modality-v3` uses CSS custom properties for styling. Adding the `.dark` class to any ancestor (e.g., `<html>`, `<body>`, or your app root) automatically activates the built-in dark palette.

### CSS Custom Properties

| Variable | Light Default (`:root`) | Dark Default (`.dark`) | Description |
|---|---|---|---|
| `--vm-bg` | `#ffffff` | `#1f2937` | Modal and minimized box background color |
| `--vm-text` | `#555` | `#e5e7eb` | Primary text and icon color |
| `--vm-border` | `#e9e9e9` | `#374151` | Header, footer, and minimized box border color |
| `--vm-overlay` | `rgba(0, 0, 0, 0.3)` | `rgba(0, 0, 0, 0.7)` | Backdrop overlay color |
| `--vm-ok` | `#2a6ec3` | `#2563eb` | Primary OK button background color |
| `--vm-cancel` | `#6b7280` | `#4b5563` | Cancel button background color |

You can override these variables globally in your CSS:

```css
:root {
  --vm-ok: #10b981;
  --vm-cancel: #64748b;
  --vm-overlay: rgba(15, 23, 42, 0.5);
}
```

---

## API Reference

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `modelValue` (`v-model`) | `boolean` | `undefined` | Controls open/closed state reactively |
| `minimizable` | `boolean` | `false` | Displays a minimize button in the header and enables bottom-right docking |
| `minimized` (`v-model:minimized`) | `boolean` | `undefined` | Controls minimized state reactively |
| `teleport` | `boolean \| string` | `false` | Teleports modal to `body` when `true`, or to a CSS selector when passed a non-empty string |
| `width` | `string` | `"400px"` | CSS width of the dialog |
| `centered` | `boolean` | `false` | Vertically centers the dialog in the viewport |
| `overlay` | `boolean` | `true` | Displays the backdrop overlay behind the modal |
| `textCenter` (`text-center`) | `boolean` | `false` | Centers text inside `.vm-body` |
| `title` | `string` | `"Modal"` | Default header title text (and label in the minimized dock box) |
| `titleClass` (`title-class`) | `string` | `""` | Custom CSS class applied to the default title `<span>` |
| `hideHeader` (`hide-header`) | `boolean` | `false` | Hides the modal `<header>` |
| `hideFooter` (`hide-footer`) | `boolean` | `false` | Hides the modal `<footer>` |
| `okTitle` (`ok-title`) | `string` | `"Ok"` | Label for the OK button |
| `okDisabled` (`ok-disabled`) | `boolean` | `false` | Disables the OK button |
| `okClass` (`ok-class`) | `string` | `""` | Custom CSS class applied to the OK button |
| `hideOk` (`hide-ok`) | `boolean` | `false` | Hides the OK button |
| `okLoading` (`ok-loading`) | `boolean` | `false` | Shows a spinner in the OK button, blocks `ok` clicks, and disables Cancel |
| `cancelTitle` (`cancel-title`) | `string` | `"Cancel"` | Label for the Cancel button |
| `cancelDisabled` (`cancel-disabled`) | `boolean` | `false` | Disables the Cancel button |
| `cancelClass` (`cancel-class`) | `string` | `""` | Custom CSS class applied to the Cancel button |
| `hideCancel` (`hide-cancel`) | `boolean` | `false` | Hides the Cancel button |
| `noCloseOnBackdrop` (`no-close-on-backdrop`) | `boolean` | `false` | Prevents closing when clicking on the backdrop |
| `noCloseOnEsc` (`no-close-on-esc`) | `boolean` | `false` | Prevents closing when pressing the `Escape` key |
| `error` | `boolean` | `false` | Displays an animated error icon and centers body content |
| `success` | `boolean` | `false` | Displays an animated success icon and centers body content |

### Events

| Event | Payload | Description |
|---|---|---|
| `open` | — | Emitted when the modal opens |
| `hide` | — | Emitted when the modal closes |
| `minimize` | — | Emitted when the modal transitions to minimized state |
| `restore` | — | Emitted when a minimized modal is restored |
| `ok` | `MouseEvent` | Emitted when the OK button is clicked (ignored while `okLoading` is `true`) |
| `cancel` | `MouseEvent` | Emitted when the Cancel button is clicked |
| `update:modelValue` | `boolean` | Emitted when open visibility changes (`v-model`) |
| `update:minimized` | `boolean` | Emitted when minimized state changes (`v-model:minimized`) |

### Exposed Methods

Access these via a template `ref` on `<VueModalityV3>`:

| Method | Signature | Description |
|---|---|---|
| `open` | `() => void` | Opens the modal, or restores it if currently minimized |
| `hide` | `() => void` | Closes the modal and resets its minimized state |
| `minimize` | `() => void` | Minimizes the modal (requires `minimizable` to be `true` and modal to be open) |
| `restore` | `() => void` | Restores the modal from minimized state |

### Slots

| Slot | Scoped Props | Description |
|---|---|---|
| `default` | — | Main modal body content |
| `header` | `{ hide, minimize }` | Replaces the default title inside `.vm-header` |
| `footer` | `{ ok, cancel, hide }` | Replaces the default Cancel and OK buttons inside `.vm-footer` |

---

## Development

Run the local playground or build the library:

```bash
npm install
npm run dev      # Start Vite playground
npm run build    # Run vue-tsc type check and build dist/
```

---

## License

[MIT](./package.json) © [Victor Pereira](https://github.com/ovictorpereira)
