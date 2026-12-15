import type { App, Plugin } from "vue";
import VueModalityV3 from "./components/VueModalityV3.vue";

type VueModalityComponent = typeof VueModalityV3 & Plugin;

const VueModalityPlugin: VueModalityComponent = Object.assign(VueModalityV3, {
  install(app: App) {
    app.component("VueModalityV3", VueModalityV3);
  },
});

export default VueModalityPlugin;
