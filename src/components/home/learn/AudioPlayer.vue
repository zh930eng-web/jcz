<script setup>
import { ref } from "vue";

const props = defineProps({
    src: String,
});

const audioRef = ref(null);

function handlePlay() {
    audioRef.value.play();
}
</script>

<template>
    <div class="audio-container" @click="handlePlay">
        <svg
            t="1712456439740"
            class="icon"
            viewBox="0 0 1024 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            p-id="4274"
            width="24"
            height="24"
        >
            <path
                d="M640 1007.232v-134.72C788.8 819.648 896 679.04 896 512c0-166.912-107.2-307.584-256-360.448V16.768C860.672 73.728 1024 273.536 1024 512c0 238.528-163.328 438.336-384 495.232zM192 768c-106.048 0-192-86.016-192-192v-128a192 192 0 0 1 192-192h64L576 0v1024L256 768H192z m256 0V256l-128 128H192a64 64 0 0 0-64 64v128c0 35.392 28.608 64 64 64h128l128 128z m384-256c0 119.104-81.728 218.368-192 246.912v-136.64c38.144-22.208 64-63.04 64-110.272s-25.856-88.064-64-110.272v-136.64c110.272 28.48 192 127.744 192 246.912z"
                fill="#ffffff"
                p-id="4275"
            ></path>
        </svg>
        <audio ref="audioRef" :src="props.src"></audio>
    </div>
</template>

<style lang="scss" scoped>
.audio-container {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.2rem;
    height: 2.2rem;
    padding: 0.5rem;
    border-radius: 50%;
    background-color: $background-base;
}
</style>
