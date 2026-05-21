<script setup>
import { ref } from "vue";

const camera = ref(null);

function handleRecord() {
    console.log("开始录制");
    camera.value.start();
}

function handleSubmit() {
    console.log("提交");
    camera.value.stop();
}
</script>

<template>
    <div>
        <my-camera ref="camera" :resolution="{ width: 500, height: 400 }" autoplay>
            <button @click="handleRecord">开始录制</button>
            <button @click="handleSubmit">提交</button>
        </my-camera>
    </div>
</template>

<style lang="scss" scoped>
:deep(#camera-container) {
    height: 400px;

    #slot-container {
        display: flex;
        justify-content: space-between;

        button {
            font-size: 1rem;
            border-radius: 7px;
            height: max-content;

            &:first-child {
                border-top-left-radius: 0;
            }

            &:last-child {
                border-top-right-radius: 0;
            }

            &:hover {
                transform: none;
            }
        }
    }
}
</style>
