<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";

const parentWidth = ref(0);
const parentHeight = ref(0);

function resizeHandler() {
    parentWidth.value = 1000;
    parentHeight.value = 700;
}

let handler;

onMounted(() => {
    const parentElement = document.querySelector(".cicada-container");
    handler = () => resizeHandler(parentElement);
    handler();
    window.addEventListener("resize", handler);
});

onUnmounted(() => {
    window.removeEventListener("resize", handler);
});

const leftCicadaStyle = computed(() => {
    let left, bottom, height, width;
    if (parentWidth.value < 840) {
        width = "21rem";
        height = "21rem";
        left = "-3rem";
    } else if (parentWidth.value < 1150) {
        width = "25rem";
        height = "25rem";
        left = "-1rem";
    } else {
        width = "28rem";
        height = "28rem";
    }

    if (parentHeight.value < 600) {
        bottom = "3rem";
    } else if (parentHeight.value < 750) {
        bottom = "7rem";
    } else {
        bottom = "10rem";
    }

    return {
        left,
        bottom,
        height,
        width,
    };
});

const rightCicadaStyle = computed(() => {
    let right, bottom, height, width;
    if (parentWidth.value < 840) {
        width = "23rem";
        height = "23rem";
        right = "-3rem";
    } else if (parentWidth.value < 1150) {
        width = "26rem";
        height = "26rem";
        right = "-1rem";
    } else {
        width = "29rem";
        height = "29rem";
    }

    if (parentHeight.value < 600) {
        bottom = "3rem";
    } else if (parentHeight.value < 750) {
        bottom = "7rem";
    } else {
        bottom = "10rem";
    }

    return {
        right,
        bottom,
        height,
        width,
    };
});
</script>

<template>
    <img src="/bg-cicada-left.png" class="cicada-left" :style="leftCicadaStyle" />
    <img src="/bg-cicada-right.png" class="cicada-right" :style="rightCicadaStyle" />
</template>

<style lang="scss" scoped>
img {
    position: absolute;
    width: 25rem;
    height: 25rem;
    object-fit: contain;

    &.cicada-left {
        bottom: 3rem;
        left: 0;
    }

    &.cicada-right {
        width: 26rem;
        height: 28rem;
        bottom: 3rem;
        right: 3rem;
    }
}
</style>
