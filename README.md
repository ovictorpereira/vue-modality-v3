# vue-modality-v3
A really nice Vue.js modal component. (**Compatible with Vue.js 3**)

#### [Demo](https://ovictorpereira.github.io/vue-modality-v3/ "Demo")

## Installation
NPM
```bash
$ npm install vue-modality-v3
``` 


Register the component globally...
```js
import { createApp } from 'vue'
import App from './App.vue'

import VueModalityV3 from 'vue-modality-v3';
import 'vue-modality-v3/dist/style.css'
// don't forget to load the css file

createApp(App)
.use(VueModalityV3) // or .component('VueModalityV3', VueModalityV3)
.mount('#app')
``` 

... or import it locally
```js
<script setup>
import VueModalityV3 from 'vue-modality-v3';
import 'vue-modality-v3/dist/style.css'
</script>
``` 

## Usage

### Using `ref`
```html
<button @click="openMyModal()">Open</button>

<vue-modality-v3 ref="myRef" title="My Title" centered>
  body content
</vue-modality-v3>
```

```js
<script setup>
import { ref } from 'vue';

const myRef = ref(null)
const openMyModal = () => { myRef.value.open() }
</script>
```

### Using `v-model`
```html
<button @click="showModal = true">Open</button>

<vue-modality-v3 v-model="showModal" title="My Title" centered>
  body content
</vue-modality-v3>
```



## Available props

| Prop                             | Type             | Default                | Description              |
|--------------------------|---------------|--------------------|----------------------|
| model-value / v-model | Boolean | undefined | Controls visibility reactively |
| minimizable | Boolean | false | Shows minimize (`_`) button in header and docks at bottom-right |
| minimized / v-model:minimized | Boolean | undefined | Controls minimized state reactively |
| teleport | Boolean \| String | false | Teleports modal to `body` (`true`) or selector |
| width         |               String |    400px                   |                                             |
| centered   | Boolean           | false                    | Vertically  centered   |
| overlay    | Boolean           | true     | Shows backdrop overlay |
| text-center         |               Boolean |    false                   |                                             |
| title     |         String           |     Modal                |                             |
| title-class   | String           |                        |                                           |
| hide-header     | Boolean           |      false                  |                 |
| hide-footer     | Boolean           |         false               |                 |
| ok-title     | String           |            Ok            |                  |
| ok-disabled     | Boolean           |         false               |                 |
| ok-class     | String           |                        |                 |
| ok-loading     | Boolean           |        false          |      Shows the loading icon           |
| hide-ok     | Boolean           |      false                  |       Hides the ok button          |
| cancel-title     | String           |          Cancel              |                |
| cancel-disabled     | Boolean           |         false               |                 |
| cancel-class     | String           |                        |                 |
| hide-cancel     | Boolean           |      false                  |       Hides the cancel button          |
| no-close-on-backdrop     | Boolean           |      false                  |               |
| no-close-on-esc     | Boolean           |      false                  |               |
| error     | Boolean           |      false                  |      Shows error icon         |
| success     | Boolean           |      false                  |      Shows success icon         |

## Events
| Event    |  Description |
|----------|--------------|
| open     |  When you open the modal       |
| hide     |   When you hide the modal       |
| minimize | When the modal is minimized |
| restore  | When the modal is restored from minimized state |
| ok        |    When the Ok button is pressed      |
| cancel        |    When the Cancel button is pressed      |
| update:modelValue | Emitted when visibility changes (`v-model`) |
| update:minimized | Emitted when minimized state changes (`v-model:minimized`) |

## Exposed Methods (via `ref`)
| Method | Description |
|--------|-------------|
| `open()` | Opens the modal (or restores it if minimized) |
| `hide()` | Closes the modal |
| `minimize()` | Minimizes the modal (when `minimizable` is `true`) |
| `restore()` | Restores the minimized modal |

## Slots
| Slot | Scoped Props | Description |
|------|--------------|-------------|
| default | — | Modal body content |
| header | `{ hide, minimize }` | Custom header content |
| footer | `{ ok, cancel, hide }` | Custom footer content |