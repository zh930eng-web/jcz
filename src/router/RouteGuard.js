import { useUserInfoStore } from "@/stores/useUserInfoStore";

/**
 * 注册路由守卫：
 * - 已登录用户访问 /auth 下的页面时，自动跳转到音素学习页
 * - 未登录用户访问 /home 下的页面时，跳转到落地页
 */
export function setupRouteGuard(router) {
    router.beforeEach((to) => {
        const store = useUserInfoStore();
        const isLoggedIn = Boolean(store.user && store.user.token);

        // 未登录用户访问 /home 下的页面时，跳转到落地页
        if (to.path.startsWith("/home") && !isLoggedIn) {
            return { name: "landing" };
        }

        // 已登录用户访问 /auth 下的页面时，跳转到学习页
        if (to.path.startsWith("/auth") && isLoggedIn) {
            return { name: "phoneme" };
        }

        return true;
    });
}
