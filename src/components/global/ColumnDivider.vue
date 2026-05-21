<script setup>
const props = defineProps(["style"]);
</script>

<template>
    <div class="divider" :style="props.style"></div>
</template>

<style lang="scss" scoped>
.divider {
    display: inline-block;
    width: 1px;
    height: 65%;
    background-color: $divider-base;
}
</style>
