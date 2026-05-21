import { defineStore } from "pinia";
import { ref } from "vue";

export const useUserInfoStore = defineStore(
    "userInfo",
    () => {
        const user = ref({});

        // 清除用户信息
        function clearUser() {
            user.value = {};
        }

        // 设置用户信息
        function setUser(userInfo) {
            user.value = {
                ...user.value,
                ...userInfo,
            };
        }

        return {
            user,
            setUser,
            clearUser,
        };
    },
    {
        persist: true,
    }
);
