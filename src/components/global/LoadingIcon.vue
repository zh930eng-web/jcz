<script setup>
import { computed } from "vue";

const props = defineProps({
    position: {
        type: String,
        default: "center",
        validator: (value) => {
            return ["center", "left", "right"].includes(value);
        },
    },
});

const top = computed(() => {
    if (props.position === "top") {
        return "10%";
    } else if (props.position === "center") {
        return "50%";
    } else {
        return "90%";
    }
});
</script>

<template>
    <div class="loader"></div>
</template>

<style lang="scss" scoped>
.loader {
    position: fixed;
    top: v-bind("top");
    left: 50%;
    transform: translate(-50%, -50%);
    color: $background-base;
    width: 4px;
    aspect-ratio: 1;
    border-radius: 50%;
    box-shadow:
        19px 0 0 7px,
        38px 0 0 3px,
        57px 0 0 0;
    transform: translateX(-38px);
    animation: l21 0.5s infinite alternate linear;
}

@keyframes l21 {
    50% {
        box-shadow:
            19px 0 0 3px,
            38px 0 0 7px,
            57px 0 0 3px;
    }
    100% {
        box-shadow:
            19px 0 0 0,
            38px 0 0 3px,
            57px 0 0 7px;
    }
}
</style>
