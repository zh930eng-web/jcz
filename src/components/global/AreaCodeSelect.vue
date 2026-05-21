<script setup>
import { computed } from "vue";

const props = defineProps({
    modelValue: {
        type: String,
        default: "+86",
    },
});

const emit = defineEmits(["update:modelValue"]);

const options = [
    { label: "中国大陆 +86", value: "+86" },
    { label: "中国香港 +852", value: "+852" },
    { label: "中国澳门 +853", value: "+853" },
    { label: "中国台湾 +886", value: "+886" },
];

const current = computed({
    get: () => props.modelValue,
    set: (val) => emit("update:modelValue", val),
});
</script>

<template>
    <el-select v-model="current" size="large" class="area-code-select">
        <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
</template>

<style scoped lang="scss">
.area-code-select {
    width: 8rem;
}
</style>
