import { createApp } from "vue";
import VueModalityV3 from "../src/index";
import App from "./App.vue";

const app = createApp(App);
app.use(VueModalityV3);
app.mount("#app");
