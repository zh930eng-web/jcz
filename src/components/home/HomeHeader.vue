<script setup>
import { getSidebarReq } from "@/apis/learn/sidebar";
import ColumnDivider from "@/components/global/ColumnDivider.vue";
import IconLogo from "@/components/icons/IconLogo.vue";
import { useParams } from "@/composables/useParams";
import { useUserInfoStore } from "@/stores/useUserInfoStore";
import { formatNumber } from "@/utils/num";
import { typeMap } from "@/utils/path";
// import { UserFilled } from "@element-plus/icons-vue";
import { computed, ref, watch, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import ProgressInfo from "./ProgressInfo.vue";
import HelperIcon from "@/components/icons/HelperIcon.vue";
import NotificationIcon from "@/components/icons/NotificationIcon.vue";

const { clearUser } = useUserInfoStore();
const router = useRouter();
const route = useRoute();
const routeName = useParams().routeName;

const rawLists = ref([]);
const flatLists = computed(() => {
    const res = [];
    rawLists.value.forEach((item) => {
        item.data.forEach((subItem) => {
            res.push(subItem);
        });
        res.push({
            name: `检测${formatNumber(item.group_id)}`,
            id: item.group_id,
            learned: item.data[item.data.length - 1].learned,
        });
    });
    return res;
});

const progress = computed(() => {
    if (flatLists.value.length === 0) return 0;
    return Math.floor((flatLists.value.filter((item) => item.learned).length / flatLists.value.length) * 100);
});

watchEffect(() => {
    console.log("progress is:", progress.value);
});

// 获取 rawLists
watch(
    [routeName, () => route.query],
    async() => {
        if (typeMap[routeName.value] === undefined) return;
        rawLists.value = await getSidebarReq(typeMap[routeName.value]);
    },
    { immediate: true }
);

function handleLogout() {
    clearUser();
    router.replace({ name: "login" });
}

function handleSelect(index) {
    // 对部分板块指定一个默认跳转项；其他板块交给侧边栏加载后自动定位
    const defaultQueryMap = {
        phoneme: "a",
        character: "上",
        word: "报道",
    };
    const name = defaultQueryMap[index];
    if (name) {
        router.push({ name: index, query: { name } });
    } else {
        router.push({ name: index });
    }
}

function goToUserCenter() {
    router.push({ name: "userData" });
}
</script>

<template>
    <header class="header-container">
        <nav>
            <IconLogo />
            <ColumnDivider />
            <el-menu mode="horizontal" :ellipsis="false" :default-active="routeName" @select="handleSelect">
                <el-menu-item index="phoneme">音素</el-menu-item>
                <ColumnDivider />
                <el-menu-item index="character">单字</el-menu-item>
                <ColumnDivider />
                <el-menu-item index="word">词语</el-menu-item>
                <ColumnDivider />
                <el-menu-item index="sentence">句子</el-menu-item>
            </el-menu>
        </nav>
        <div class="header-status">
            <ProgressInfo label="学习进度" :percentage="progress" />
            <ColumnDivider />
            <div class="controls-container">
                <HelperIcon />
                <NotificationIcon />
            </div>
            <ColumnDivider />
            <el-popover placement="bottom" trigger="hover">
                <template #reference>
                    <el-avatar :icon="UserFilled" alt="用户头像"></el-avatar>
                </template>
                <template #default>
                    <button style="margin: 0.5rem" @click="goToUserCenter">个人中心</button>
                    <button style="margin: 0.5rem" @click="handleLogout">退出登录</button>
                </template>
            </el-popover>
        </div>
    </header>
</template>

<style lang="scss" scoped>
.header-container {
    height: 4rem;
    display: flex;
    justify-content: space-between;
    align-items: center;

    nav {
        display: flex;
        align-items: center;
        height: 100%;

        :deep(.el-menu.el-menu--horizontal) {
            border: none;
            align-items: center;
            gap: 2px;
            margin-left: 2px;
        }

        :deep(li.el-menu-item) {
            font-size: 1rem;
            color: $text-black-base;
            transition:
                background-color 0.3s,
                color 0.3s,
                border-radius 0.3s;
        }

        :deep(.el-menu--horizontal li.el-menu-item:not(.is-disabled, .is-active):hover) {
            background-color: $background-base-light;
            color: $text-black-base;
        }

        :deep(li.el-menu-item.is-active) {
            background-color: $background-base;
            color: $text-white-base;
        }

        :deep(.el-menu--horizontal > .el-menu-item.is-active) {
            border: none;
            color: $text-white-base !important;
            border-radius: 7px;
        }
    }

    .header-status {
        margin-right: 2.5rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        height: 100%;

        .controls-container {
            display: flex;
            gap: 2.5rem;
        }
    }
}
</style>
