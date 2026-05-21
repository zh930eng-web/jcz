<script setup>
const props = defineProps(["style", "handleClick"]);
</script>

<template>
    <svg
        xmlns="http://www.w3.org/2000/svg"
        xmlns:xlink="http://www.w3.org/1999/xlink"
        width="20.33349609375"
        height="20.333984375"
        viewBox="0 0 20.33349609375 20.333984375"
        fill="none"
        :style="props.style"
        @click="handleClick"
    >
        <path
            stroke="rgba(51, 51, 51, 1)"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
            d="M3.75 16.5833L3.75 7.41667C3.75 3.87283 6.62283 1 10.1667 1C13.7105 1 16.5833 3.87283 16.5833 7.41667L16.5833 16.5833M1 16.5833L19.3333 16.5833"
        ></path>
        <path
            d="M10.1667 19.334C11.4323 19.334 12.4583 18.308 12.4583 17.0423L12.4583 16.584L7.875 16.584L7.875 17.0423C7.875 18.308 8.90102 19.334 10.1667 19.334Z"
            stroke="rgba(51, 51, 51, 1)"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
        ></path>
    </svg>
</template>

<style lang="scss" scoped>
svg {
    cursor: pointer;
    transition: transform 0.3s;

    &:hover {
        transform: scale(1.1);
    }
}
</style>
