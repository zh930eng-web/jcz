<script setup>
const props = defineProps({
    size: {
        type: String,
        default: "small",
    },
    visible: {
        type: Boolean,
        default: false,
    },
});
</script>

<template>
    <el-text v-show="props.visible" :size="props.size" type="danger">
        <slot></slot>
    </el-text>
</template>

<style lang="scss">
.el-text {
    display: block;
    margin-top: -0.3rem;
}
</style>
