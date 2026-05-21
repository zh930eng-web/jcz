<script setup>
const props = defineProps(["style", "handleClick"]);
</script>

<template>
    <svg
        xmlns="http://www.w3.org/2000/svg"
        xmlns:xlink="http://www.w3.org/1999/xlink"
        width="20.33349609375"
        height="20.3330078125"
        viewBox="0 0 20.33349609375 20.3330078125"
        fill="none"
        :style="props.style"
        @click="handleClick"
    >
        <path
            d="M10.1667 19.3333C12.698 19.3333 14.9896 18.3073 16.6485 16.6485C18.3073 14.9896 19.3333 12.6979 19.3333 10.1667C19.3333 7.63538 18.3073 5.34371 16.6485 3.68485C14.9896 2.02602 12.698 1 10.1667 1C7.63538 1 5.34372 2.02602 3.68485 3.68485C2.02602 5.34371 1 7.63538 1 10.1667C1 12.6979 2.02602 14.9896 3.68485 16.6485C5.34372 18.3073 7.63538 19.3333 10.1667 19.3333Z"
            stroke="rgba(51, 51, 51, 1)"
            stroke-width="2"
            stroke-linejoin="round"
        ></path>
        <path
            stroke="rgba(51, 51, 51, 1)"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
            d="M10.167 12.2865L10.167 10.4531C11.6858 10.4531 12.917 9.2219 12.917 7.70312C12.917 6.18435 11.6858 4.95312 10.167 4.95312C8.64821 4.95312 7.41699 6.18435 7.41699 7.70312"
        ></path>
        <path
            d="M10.1673 16.4108C10.8001 16.4108 11.3132 15.8978 11.3132 15.265C11.3132 14.6322 10.8001 14.1191 10.1673 14.1191C9.5345 14.1191 9.02148 14.6322 9.02148 15.265C9.02148 15.8978 9.5345 16.4108 10.1673 16.4108Z"
            fill-rule="evenodd"
            fill="#333333"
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
