import "@/styles/global.scss";
import "element-plus/dist/index.css";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import Camera from "simple-vue-camera";
import "video.js/dist/video-js.css";
import { createApp } from "vue";

import App from "./App.vue";
import router from "./router";

const app = createApp(App);

// 创建 pinia 实例
const pinia = createPinia();
// 使用插件
pinia.use(piniaPluginPersistedstate);

// 注册组件
app.component("my-camera", Camera);
app.use(pinia);
app.use(router);
app.mount("#app");
