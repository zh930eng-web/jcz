<script setup>
const props = defineProps(["style"]);
</script>

<template>
    <img src="/logo-name.png" :style="props.style" />
</template>

<style lang="scss" scoped>
img {
    width: 7rem;
    margin: 1rem 2rem;
}
</style>
