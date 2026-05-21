<script setup>
import { useParams } from "@/composables/useParams";
import { useRouter } from "vue-router";

const routeName = useParams().routeName;
const router = useRouter();

function navigate(name) {
    router.push({ name });
}
</script>

<template>
    <nav>
        <el-menu mode="vertical" :default-active="routeName">
            <el-menu-item index="userData" @click="navigate('userData')">
                <svg
                    t="1713577283886"
                    class="icon"
                    viewBox="0 0 1024 1024"
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    p-id="7710"
                    width="24"
                    height="24"
                >
                    <path
                        d="M85.504 938.688H1024V1024H0v-85.312h0.192V0h85.312v938.688zM128 723.328l212.736-271.552 303.424 155.52L990.912 256v632.64H128v-165.312z"
                        fill="currentColor"
                        p-id="7711"
                    ></path>
                </svg>
                <template #title>学习数据</template>
            </el-menu-item>
            <el-sub-menu index="userInfo">
                <template #title
                    ><svg
                        t="1713577665246"
                        class="icon"
                        viewBox="0 0 1024 1024"
                        version="1.1"
                        xmlns="http://www.w3.org/2000/svg"
                        p-id="11353"
                        width="24"
                        height="24"
                    >
                        <path
                            d="M512 512c123.776 0 224-100.224 224-224S635.776 64 512 64a223.936 223.936 0 0 0-224 224C288 411.776 388.224 512 512 512z m0 64c-149.504 0-448 85.76-448 256v128h896v-128c0-170.24-298.496-256-448-256z"
                            fill="currentColor"
                            p-id="11354"
                            data-spm-anchor-id="a313x.search_index.0.i4.4f153a81BksRI4"
                            class="selected"
                        ></path>
                    </svg>
                    <span>个人信息</span>
                </template>
                <el-menu-item index="userProfile" @click="navigate('userProfile')">个人资料</el-menu-item>
                <el-menu-item index="userPassword" @click="navigate('userPassword')">修改密码</el-menu-item>
                <el-menu-item index="userPhone" @click="navigate('userPhone')">改绑手机</el-menu-item>
            </el-sub-menu>
        </el-menu>
        <img src="/bg-cicada-icon.png" />
    </nav>
</template>

<style lang="scss" scoped>
nav {
    position: absolute;
    left: 0;
    top: 0;
    display: flex;
    flex-direction: column;
    width: 13rem;
    align-items: center;
    height: 100%;
    border-right: 1px solid $background-base;
    padding: 2rem 0;
    overflow: auto;

    :deep(.el-menu) {
        border: none;
        align-items: center;
        gap: 2px;
        margin-top: 10rem;
    }

    @media (min-height: 900px) {
        .el-menu {
            margin-top: 14rem;
        }
    }

    :deep(li.el-menu-item) {
        svg {
            margin-right: 0.7rem;
        }
        font-size: 1rem;
        color: $text-black-base;
        transition:
            background-color 0.3s,
            color 0.3s,
            border-radius 0.3s;
    }

    :deep(li.el-menu-item:not(.is-disabled, .is-active):hover) {
        background-color: $background-base-light;
        color: $text-black-base;
    }

    :deep(li.el-sub-menu div.el-sub-menu__title:hover) {
        background-color: transparent;
    }

    :deep(li.el-menu-item.is-active) {
        background-color: $background-base;
        color: $text-white-base;
    }

    :deep(ul.el-menu.el-menu--inline) {
        margin-top: 0;
    }

    :deep(.el-menu-item.is-active) {
        border: none;
        color: $text-white-base !important;
        border-radius: 7px;
    }

    img {
        position: absolute;
        bottom: 6rem;
        width: 60%;
    }

    @media (min-height: 900px) {
        img {
            bottom: 8rem;
        }
    }

    @media (max-height: 680px) {
        img {
            position: relative;
            margin-top: 10rem;
        }
    }

    :deep(.el-sub-menu__title) {
        svg {
            margin-right: 0.7rem;
        }
        span {
            margin-right: 0.3rem;
        }
    }
}
</style>
