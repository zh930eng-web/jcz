<script setup>
import PinYin from "./PinYin.vue";
import VideoPlayer from "./VideoPlayer.vue";

const props = defineProps({
    src: {
        String,
    },
    spells: {
        type: String,
    },
    name: {
        type: String,
    },
});
</script>

<template>
    <div class="relation-group">
        <div class="relation-header">
            <PinYin :spells="props.spells" />
            <span>{{ props.name }}</span>
        </div>
        <div class="relation-video">
            <VideoPlayer :src="props.src" />
        </div>
    </div>
</template>

<style lang="scss" scoped>
.relation-group {
    .relation-header {
        margin-bottom: 0.5rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;

        span {
            font-size: 1.1rem;
            font-weight: 600;
            color: #333;
        }
    }

    .relation-video {
        width: 340px;
        height: 255px;
        border-radius: 12px;
        overflow: hidden;
        background: #3a3a3a;
    }
}
</style>
