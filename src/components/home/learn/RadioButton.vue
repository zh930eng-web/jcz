<script setup>
const props = defineProps(["value", "label", "isError", "disabled"]);
</script>

<template>
    <el-radio-button
        :label="props.label"
        :value="props.value"
        :class="{ 'is-error': isError }"
        :disabled="props.disabled"
    ></el-radio-button>
</template>

<style lang="scss" scoped>
.el-radio-button {
    :deep(.el-radio-button__inner) {
        display: flex;
        justify-content: center;
        align-items: center;
        border: 1px solid $background-base;
        border-radius: 7px;
        width: 11rem;
        height: 4rem;
        margin: 0.5rem;
        font-size: 1.4rem;
    }

    :deep(.el-radio-button__inner:hover) {
        color: $text-highlight-base;
    }

    &.is-active {
        :deep(.el-radio-button__inner) {
            color: $text-white-base;
            border: 1px solid $background-base;
            background-color: $background-base;
            box-shadow: none;
        }
    }

    &.is-error {
        :deep(.el-radio-button__inner) {
            border: 1px solid $background-error-base;
            background-color: $background-error-base;
            color: $text-white-base;
        }
    }
}
</style>
