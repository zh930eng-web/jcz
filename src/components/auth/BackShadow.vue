<script setup></script>

<template>
    <div class="shadow left"></div>
    <div class="shadow right"></div>
</template>

<style lang="scss" scoped>
.shadow {
    position: absolute;
    z-index: -1;
    width: 15rem;
    height: 15rem;
    border-radius: 50%;
    background-color: $background-shadow-base;
    filter: blur(6rem);
}

.left {
    left: -2rem;
    bottom: 8rem;
}

.right {
    right: -2rem;
    top: 5rem;
}
</style>
