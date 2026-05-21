<script setup>
import { getSidebarReq } from "@/apis/learn/sidebar";
import { useParams } from "@/composables/useParams";
import { formatCnNumber, formatNumber } from "@/utils/num";
import { typeMap } from "@/utils/path";
import { computed, ref, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";

const activeName = ref("");
const route = useRoute();
const router = useRouter();
const routeName = useParams().routeName;
const rawLists = ref([]);

// 判断是否为句子模块（需要更宽的侧边栏）
const isSentence = computed(() => routeName.value === "sentence");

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
    return res.map((el, idx) => ({ ...el, _idx: idx }));
});
const firstUnlockableIndex = computed(() => {
    const idx = flatLists.value.findIndex((item) => !item.learned);
    return idx === -1 ? flatLists.value.length - 1 : idx;
});

watchEffect(() => {
    if (flatLists.value.length > 0 && activeName.value === "") {
        router.push({ name: routeName.value, query: { name: flatLists.value[0].name } });
    }
});

watchEffect(async() => {
    // 别删这个, 或者改用 watch
    route.query.name;
    rawLists.value = await getSidebarReq(typeMap[routeName.value]);
});

// 负责同步 SideBar 选中状态，其他地方不应该手动设置 activeName
watchEffect(() => {
    if (!route.query.name) {
        activeName.value = "";
        return;
    }
    if (route.query.name && isNaN(Number(route.query.name))) {
        activeName.value = route.query.name;
    } else {
        // 说明是检查点
        activeName.value = `检测${formatNumber(Number(route.query.name))}`;
    }
});

// 如果当前路由指向了未解锁项，强制回到第一个可用的项目
watchEffect(() => {
    if (flatLists.value.length === 0) return;
    const unlockIdx = firstUnlockableIndex.value;
    const unlockName = flatLists.value[unlockIdx].name;

    const currentQueryName = route.query.name;
    const currentIdx = flatLists.value.findIndex((item) => {
        if (currentQueryName === item.name) return true;
        if (!isNaN(Number(currentQueryName)) && item.name === `检测${formatNumber(Number(currentQueryName))}`) return true;
        return false;
    });

    if (currentIdx === -1 || !isTabEnabled(flatLists.value[currentIdx], currentIdx)) {
        activeName.value = unlockName;
        router.replace({ name: routeName.value, query: { name: unlockName } });
    }
});

function handleTabClick(tab) {
    // 将 name 作为路径参数
    const paneName = tab.paneName;
    const checkPointReg = /^检测.$/;
    if (checkPointReg.test(paneName)) {
        router.push({ name: routeName.value, query: { name: formatCnNumber(paneName.slice(2)) } });
    } else {
        router.push({ name: routeName.value, query: { name: paneName } });
    }
}

function isTabEnabled(el, index) {
    // 已学过的可以点击；未学过只解锁第一个未学项
    if (el.learned) return true;
    return index === firstUnlockableIndex.value;
}
</script>

<template>
    <el-tabs
        v-model="activeName"
        class="side-bar-container"
        :class="{ 'side-bar-sentence': isSentence }"
        type="border-card"
        tab-position="left"
        @tab-click="handleTabClick"
    >
        <el-tab-pane
            v-for="el in flatLists"
            :id="el.id"
            :key="el.name"
            :label="el.name"
            :disabled="!isTabEnabled(el, el._idx)"
            :name="el.name"
        ></el-tab-pane>
    </el-tabs>
</template>

<style lang="scss" scoped>
.side-bar-container {
    border: none;
    width: 10rem;
    min-width: 10rem;
    max-width: 10rem;
    height: calc(100vh - 6rem);
    padding: 0;
    position: relative;
    overflow: hidden;
    flex-shrink: 0;

    :deep(.el-tabs__header.is-left) {
        border-right-color: $background-base;
        background-color: transparent;
        padding: 0 6px;
        width: 100%;
        overflow-y: auto;
        overflow-x: hidden;
    }

    :deep(.el-tabs__nav) {
        width: 100%;
    }

    :deep(.el-tabs__item:not(.is-disabled, .is-active):hover) {
        color: $text-highlight-base;
    }

    :deep(.el-tabs__item:not(.is-disabled)) {
        color: $text-black-base;
    }

    :deep(.el-tabs__item.is-left.is-active) {
        background-color: $background-base;
        color: $text-white-base;
        border-radius: 7px;
    }

    :deep(.el-tabs__item) {
        justify-content: center;
        width: 100%;
        max-width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.4;
        padding: 8px 10px !important;
        height: auto;
        min-height: 40px;
        font-size: 0.85rem;
        text-align: center;
    }

    :deep(.el-tabs__content) {
        display: none;
    }
}

// 句子模块特殊样式 - 更宽，支持换行
.side-bar-sentence {
    width: 14rem !important;
    min-width: 14rem !important;
    max-width: 14rem !important;

    :deep(.el-tabs__item) {
        white-space: normal !important;
        word-break: break-all;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        text-align: left !important;
        justify-content: flex-start !important;
        line-height: 1.3;
        min-height: 44px;
    }
}
</style>
