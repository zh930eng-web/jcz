<script setup>
import { postVideoReq } from "@/apis/learn/video";
import LoadingIcon from "@/components/global/LoadingIcon.vue";
import { ElMessageBox } from "element-plus";
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";

const videoElement = ref(null);
const mediaRecorder = ref(null);
const recordedBlobs = ref([]);
const route = useRoute();
const isRecording = ref(false);
const isWaiting = ref(false);

const isJudging = ref(false);

const props = defineProps({
    control: {
        type: Boolean,
        default: true,
    },
});

const setupCamera = async() => {
    try {
        videoElement.value.srcObject = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 360 },
            frameRate: { ideal: 25 },
            audio: false,
        });
    } catch (e) {
        console.log("打开摄像头错误：", e);
    }
};

onMounted(() => {
    setupCamera();
});

const startRecording = async() => {
    recordedBlobs.value = [];
    console.log(recordedBlobs.value);
    isRecording.value = true;
    if (videoElement.value.srcObject) {
        videoElement.value.srcObject.getTracks().forEach(track => track.stop());
    }
    videoElement.value.srcObject = await navigator.mediaDevices.getUserMedia({
        video: {
            width: 640,
            height: 360,
        },
        frameRate: { ideal: 25 },
        audio: false,
    });
    videoElement.value.play();
    const stream = videoElement.value.srcObject;
    mediaRecorder.value = new MediaRecorder(stream);
    mediaRecorder.value.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
            recordedBlobs.value.push(event.data);
        }
    };
    mediaRecorder.value.start(10);
};

const stopRecording = () => {
    isRecording.value = false;
    mediaRecorder.value.stop();
    // 发送给后端
    mediaRecorder.value.onstop = async() => {
        const videoBlob = new Blob(recordedBlobs.value, { type: "video/webm" });

        const formData = new FormData();
        formData.append("video", videoBlob, "video.webm");
        formData.append("name", route.query.name);

        try {
            isWaiting.value = true;
            const res = await postVideoReq(formData);
            isWaiting.value = false;
            console.log(res);
            if (res.same === true) {
                ElMessageBox.alert("恭喜你通过啦！", "通过", {
                    confirmButtonText: "确定",
                });
            } else {
                ElMessageBox.alert("很遗憾，再接再厉！", "未通过", {
                    confirmButtonText: "确定",
                });
            }
        } catch (e) {
            console.error("上传视频错误：", e);
        }
    };
};

</script>

<template>
    <div class="video-recorder">
        <video ref="videoElement" playsinline autoplay muted />
        <button v-if="props.control && !isJudging" @click="startRecording">开始录制</button>
        <button v-if="props.control && !isJudging" @click="stopRecording">提交</button>
        <button v-if="props.control && isJudging" @click="handleRes(true)">正确</button>
        <button v-if="props.control && isJudging" @click="handleRes(false)">错误</button>
        <div v-if="isRecording" class="record-hint" />
        <LoadingIcon v-if="isWaiting" />
    </div>
</template>

<style lang="scss" scoped>
.video-recorder {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 12px;
    background: #3a3a3a;

    video {
        position: absolute;
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 12px;
        transform: scaleX(-1);  /* 水平翻转，解除镜像 */
    }

    button {
        position: absolute;
        font-size: 0.9rem;
        padding: 0.5rem 1rem;
        height: max-content;
        bottom: 10px;
        background: linear-gradient(135deg, #7dd87d, #5cb85c);
        color: #fff;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s;
        z-index: 10;

        &:first-of-type {
            left: 10px;
        }

        &:last-of-type {
            right: 10px;
        }

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }
    }

    .record-hint {
        width: fit-content;
        color: $text-red-base;
        font-weight: bold;
        font-family: monospace;
        font-size: 24px;
        clip-path: inset(0 3ch 0 0);
        animation: l4 1s steps(4) infinite;
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        top: 10px;
        background: rgba(0, 0, 0, 0.5);
        padding: 4px 12px;
        border-radius: 4px;
        z-index: 10;
    }

    .record-hint:before {
        content: "录制中...";
    }

    @keyframes l4 {
        to {
            clip-path: inset(0 -1ch 0 0);
        }
    }
}
</style>
