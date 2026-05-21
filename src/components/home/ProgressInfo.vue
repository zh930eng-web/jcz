<script setup>
const props = defineProps({
    label: String,
    percentage: {
        type: Number,
        default: 0,
    },
    size: {
        type: Number,
        default: 20,
    },
    width: {
        type: String,
        default: "15rem",
    },
});
</script>

<template>
    <div class="progress-container">
        <span>{{ props.label }}</span>
        <el-progress
            :text-inside="true"
            :stroke-width="props.size"
            :percentage="props.percentage"
            color="rgba(58, 206, 206, 1)"
            :class="{ 'low-progress': props.percentage < 20 }"
        ></el-progress>
    </div>
</template>

<style lang="scss" scoped>
.progress-container {
    display: flex;
    align-items: center;
    gap: 1rem;
    width: v-bind("props.width");

    span {
        font-size: 1rem;
        color: $text-black-base;
    }

    :deep(.el-progress) {
        width: 60%;
    }

    :deep(.low-progress .el-progress-bar__innerText) {
        color: $text-gray-base;
    }
}
</style>
