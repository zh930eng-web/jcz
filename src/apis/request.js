import { SERVER_URL } from "@/constants/request";
import { router } from "@/router/index";
import { useUserInfoStore } from "@/stores/useUserInfoStore";
import axios from "axios";
import { ElMessage } from "element-plus";

const store = useUserInfoStore();

const httpInstance = axios.create({
    baseURL: SERVER_URL,
    timeout: 60000,
});

httpInstance.interceptors.request.use(
    (config) => {
        if (store.user && store.user.token) {
            config.headers.Authorization = `Bearer ${store.user.token}`;
        }
        return config;
    },
    (error) => {
        ElMessage({
            message: "请求错误！",
            type: "error",
        });
        return Promise.reject(error);
    }
);

httpInstance.interceptors.response.use(
    (response) => {
        return response.data.data;
    },
    (error) => {
        if (!error.response) {
            ElMessage({
                message: "网络错误！",
                type: "error",
            });

            router.replace({ name: "login" });
        } else {
            switch (error.response.status) {
                case 401:
                    ElMessage({
                        message: "请重新登录！",
                        type: "warning",
                    });
                    store.clearUser();
                    router.replace({ name: "login" });
                    break;
                default:
                    ElMessage({
                        message: error.response.data.msg || error.message,
                        type: "error",
                    });
            }
        }
        return Promise.reject(error);
    }
);

export function request(config) {
    return httpInstance(config);
}
