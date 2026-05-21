<script setup>
import { VideoPlayer } from "@videojs-player/vue";
import "video.js/dist/video-js.css";

const props = defineProps({
    src: {
        type: String,
    },
    width: {
        type: Number,
        default: 400,
    },
    height: {
        type: Number,
        default: 300,
    },
});
</script>

<template>
    <div class="video-player-wrapper">
        <video-player
            :src="props.src"
            controls
            class="custom-video-player"
        ></video-player>
    </div>
</template>

<style lang="scss" scoped>
.video-player-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;

    :deep(.video-js) {
        width: 100% !important;
        height: 100% !important;
        border-radius: 10px;
        background-color: $video-bg-gray;
    }

    :deep(.video-js video) {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    :deep(.video-js .vjs-big-play-button) {
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
    }

    :deep(.video-js .vjs-tech) {
        object-fit: cover;
    }
}
</style>
