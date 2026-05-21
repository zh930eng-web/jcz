import AuthHeader from "@/views/auth/AuthHeader.vue";
import LandingView from "@/views/auth/land/LandingView.vue";
import { createRouter, createWebHistory } from "vue-router";
import { setupRouteGuard } from "./RouteGuard";

export const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: "/",
            redirect: { name: "landing" },
        },
        {
            path: "/auth",
            component: AuthHeader,
            children: [
                {
                    // path 为空展示落地页
                    path: "",
                    name: "landing",
                    component: LandingView,
                },
                {
                    path: "form",
                    component: () => import("@/views/auth/form/FormView.vue"),
                    children: [
                        {
                            // path 为空展示登录表单
                            path: "",
                            redirect: { name: "login" },
                        },
                        {
                            path: "login",
                            name: "login",
                            component: () => import("@/views/auth/form/LoginForm.vue"),
                        },
                        {
                            path: "register",
                            name: "register",
                            component: () => import("@/views/auth/form/RegisterForm.vue"),
                        },
                        {
                            path: "retrieve",
                            name: "retrieve",
                            component: () => import("@/views/auth/form/RetrieveForm.vue"),
                        },
                        {
                            path: "detail",
                            name: "detail",
                            component: () => import("@/views/auth/form/DetailsForm.vue"),
                        },
                    ],
                },
                {
                    path: "info",
                    name: "info",
                    component: () => import("@/views/auth/info/InfoView.vue"),
                },
            ],
        },
        {
            path: "/home",
            component: () => import("@/views/home/HomeView.vue"),
            children: [
                {
                    path: "",
                    redirect: { name: "phoneme" },
                },
                {
                    path: "learn",
                    name: "learn",
                    component: () => import("@/views/home/learn/LearnView.vue"),
                    children: [
                        {
                            path: "",
                            name: "learnDefault",
                            redirect: { name: "phoneme" },
                        },
                        {
                            path: "phoneme",
                            name: "phoneme",
                            component: () => import("@/views/home/learn/PhonemeView.vue"),
                        },
                        {
                            path: "word",
                            name: "word",
                            component: () => import("@/views/home/learn/WordView.vue"),
                        },
                        {
                            path: "sentence",
                            name: "sentence",
                            component: () => import("@/views/home/learn/SentenceView.vue"),
                        },
                        {
                            path: "character",
                            name: "character",
                            component: () => import("@/views/home/learn/CharacterView.vue"),
                        },
                    ],
                },
                {
                    path: "user",
                    name: "user",
                    component: () => import("@/views/home/user/UserView.vue"),
                    children: [
                        {
                            path: "",
                            name: "userDefault",
                            redirect: { name: "userData" },
                        },
                        {
                            path: "info",
                            name: "userInfo",
                            component: () => import("@/views/home/user/InfoView.vue"),
                            children: [
                                { path: "", name: "userInfoDefault", redirect: { name: "userProfile" } },
                                {
                                    path: "profile",
                                    name: "userProfile",
                                    component: () => import("@/views/home/user/ProfileView.vue"),
                                },
                                {
                                    path: "password",
                                    name: "userPassword",
                                    component: () => import("@/views/home/user/PasswordView.vue"),
                                },
                                {
                                    path: "phone",
                                    name: "userPhone",
                                    component: () => import("@/views/home/user/PhoneView.vue"),
                                },
                            ],
                        },
                        {
                            path: "data",
                            name: "userData",
                            component: () => import("@/views/home/user/DataView.vue"),
                        },
                    ],
                },
            ],
        },
    ],
});

// 注册全局路由守卫
setupRouteGuard(router);

export default router;
