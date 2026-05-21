<script setup>
import { getIsLearnedReq } from "@/apis/learn/judge";
import LoadingIcon from "@/components/global/LoadingIcon.vue";
import { ElMessageBox } from "element-plus";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";

const props = defineProps({
    spells: {
        type: String,
    },
});
const isLoading = ref(false);
const router = useRouter();

// 声调字符映射
const toneMap = {
    // 一声 (阴平) - 蓝色
    "ā": 1, "ē": 1, "ī": 1, "ō": 1, "ū": 1, "ǖ": 1,
    // 二声 (阳平) - 绿色
    "á": 2, "é": 2, "í": 2, "ó": 2, "ú": 2, "ǘ": 2,
    // 三声 (上声) - 橙色
    "ǎ": 3, "ě": 3, "ǐ": 3, "ǒ": 3, "ǔ": 3, "ǚ": 3,
    // 四声 (去声) - 红色
    "à": 4, "è": 4, "ì": 4, "ò": 4, "ù": 4, "ǜ": 4,
};

// 获取拼音的声调
function getTone(pinyin) {
    for (const char of pinyin) {
        if (toneMap[char]) {
            return toneMap[char];
        }
    }
    return 0; // 轻声或无声调
}

const spellList = computed(() => {
    if (!props.spells) return [];
    return props.spells.split(" ").map(spell => ({
        text: spell,
        tone: getTone(spell),
    }));
});

function showStopWindow(name) {
    ElMessageBox.alert(`音素 ${name} 尚未解锁`, "跳转失败", {
        confirmButtonText: "确定",
    });
}

async function handleNavigate(name) {
    isLoading.value = true;
    const res = await getIsLearnedReq(name);
    isLoading.value = false;
    if (!res.learned) {
        // 展示阻止窗口
        showStopWindow(res.no_tune_name);
        return;
    }
    // 跳转到因素学习页面
    router.push({ name: "phoneme", query: { name: res.no_tune_name } });
}
</script>

<template>
    <div class="pinyin-container">
        <span 
            v-for="(item, index) in spellList" 
            :key="index" 
            :class="'tone-' + item.tone"
            @click="handleNavigate(item.text)"
        >{{ item.text }}</span>
        <LoadingIcon v-if="isLoading" />
    </div>
</template>

<style lang="scss" scoped>
.pinyin-container {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;

    span {
        cursor: pointer;
        margin: 0 2px;
        transition: opacity 0.2s;

        &:hover {
            text-decoration: underline;
            opacity: 0.8;
        }
    }

    // 一声 - 蓝色
    .tone-1 {
        color: #2196f3;
    }

    // 二声 - 绿色
    .tone-2 {
        color: #4caf50;
    }

    // 三声 - 橙色
    .tone-3 {
        color: #ff9800;
    }

    // 四声 - 红色
    .tone-4 {
        color: #f44336;
    }

    // 轻声 - 灰色
    .tone-0 {
        color: #9e9e9e;
    }
}
</style>
