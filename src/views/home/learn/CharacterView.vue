<script setup>
import { getLearnInfoReq, setLearnInfoReq } from "@/apis/learn/learn";
import { postVideoReq } from "@/apis/learn/video";
import AudioPlayer from "@/components/home/learn/AudioPlayer.vue";
import VideoPlayer from "@/components/home/learn/VideoPlayer.vue";
import { getCheckpointInfoReq } from "@/apis/learn/checkpoint";
import { postTimeReq } from "@/apis/learn/time";
import PinYin from "@/components/home/learn/PinYin.vue";
import RelationGroup from "@/components/home/learn/RelationGroup.vue";
import { getFullAudioPath, getFullImgPath, getFullVideoPath } from "@/utils/path";
import { ElMessage } from "element-plus";
import { onMounted, onUnmounted, ref, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import TestView from "./TestView/TestView.vue";

const intervalId = ref(null);
const activeView = ref("learn");
const learnInfo = ref({
    id: 0,
    name: "",
    desc: "",
    spell_pic_uuid: "",
    relation_chars: [],
    video_uuid: "",
});
const testInfo = ref(null);
const route = useRoute();
const router = useRouter();

// 录制相关
const recorderVideo = ref(null);
const cameraStream = ref(null);
const mediaRecorder = ref(null);
const recordedBlobs = ref([]);
const recordingState = ref("idle"); // idle | recording | uploading | scoring | scored
const scoreDetail = ref(null);

watchEffect(async() => {
    const name = route.query.name;
    resetState();
    if (!name) return;
    if (isNaN(Number(name))) {
        activeView.value = "learn";
        const res = await getLearnInfoReq({ name, type: "char" });
        learnInfo.value = res;
    } else {
        activeView.value = "test";
        const res = await getCheckpointInfoReq({ name, type: "char" });
        testInfo.value = res;
    }
});

watchEffect(() => {
    if (route.query.name && !isNaN(Number(route.query.name))) {
        activeView.value = "test";
    }
});

function resetState() {
    recordingState.value = "idle";
    recordedBlobs.value = [];
    scoreDetail.value = null;
}

// 初始化摄像头预览
async function initCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 360 },
            audio: false,
        });
        cameraStream.value = stream;
        if (recorderVideo.value) {
            recorderVideo.value.srcObject = stream;
        }
    } catch (error) {
        console.error("摄像头访问失败:", error);
        ElMessage.error("无法访问摄像头，请检查权限设置");
    }
}

function stopTracks() {
    if (cameraStream.value) {
        cameraStream.value.getTracks().forEach((t) => t.stop());
        cameraStream.value = null;
    }
    if (recorderVideo.value) {
        recorderVideo.value.srcObject = null;
    }
}

async function startRecording() {
    try {
        recordedBlobs.value = [];
        scoreDetail.value = null;
        
        // 如果摄像头未初始化，先初始化
        if (!cameraStream.value) {
            await initCamera();
        }
        
        if (!cameraStream.value) {
            ElMessage.error("摄像头未就绪");
            return;
        }
        
        mediaRecorder.value = new MediaRecorder(cameraStream.value);
        mediaRecorder.value.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) {
                recordedBlobs.value.push(event.data);
            }
        };
        mediaRecorder.value.start(10);
        recordingState.value = "recording";
    } catch (error) {
        ElMessage.error("无法开始录制，请检查权限");
        console.error(error);
    }
}

async function stopRecording() {
    if (!mediaRecorder.value) return;
    recordingState.value = "uploading";
    mediaRecorder.value.stop();
    mediaRecorder.value.onstop = async() => {
        const blob = new Blob(recordedBlobs.value, { type: "video/webm" });
        await submitVideo(blob);
        // 不停止摄像头，保持预览
    };
}

async function submitVideo(blob) {
    try {
        recordingState.value = "scoring";
        
        const formData = new FormData();
        formData.append("video", blob, "video.webm");
        formData.append("name", route.query.name || learnInfo.value.name || "");

        const res = await postVideoReq(formData);
        
        if (res.same === true) {
            ElMessage.success("恭喜你通过啦！");
            scoreDetail.value = { passed: true };
        } else {
            ElMessage.warning("很遗憾，再接再厉！");
            scoreDetail.value = { passed: false };
        }
        recordingState.value = "scored";
    } catch (error) {
        recordingState.value = "idle";
        ElMessage.error("检测失败，请稍后再试");
        console.error("upload video error: ", error);
    }
}

async function jumpToNext() {
    const name = learnInfo.value.name;
    const res = await setLearnInfoReq({ name, type: "char", is_checkpoint: false });
    if (!res) return;
    router.push({ name: "character", query: { name: res.next } });
}

onMounted(() => {
    intervalId.value = setInterval(() => {
        postTimeReq();
    }, 2000);
    initCamera();
});

onUnmounted(() => {
    clearInterval(intervalId.value);
    stopTracks();
});
</script>

<template>
    <TestView v-if="activeView === 'test'" :test-info="testInfo" />
    <section v-else class="learn-page">
        <!-- 主卡片 -->
        <div class="main-card">
            <!-- 顶部：星星 + 内容卡片 + 按钮 -->
            <div class="card-header">
                <div class="star-icon">★</div>
                <div class="content-card">
                    <span class="content-text">{{ learnInfo.name }}</span>
                    <AudioPlayer v-if="learnInfo.video_uuid" class="audio-btn" :src="getFullAudioPath(learnInfo.video_uuid)" />
                </div>
                <div class="control-buttons">
                    <button 
                        class="btn-start" 
                        :disabled="recordingState === 'recording'" 
                        @click="startRecording"
                    >开始录制</button>
                    <button
                        class="btn-stop"
                        :disabled="recordingState !== 'recording'"
                        @click="stopRecording"
                    >结束录制</button>
                </div>
            </div>

            <!-- 拼音 -->
            <div v-if="learnInfo.spells" class="pinyin-row">
                <PinYin :spells="learnInfo.spells" class="pinyin-text" />
            </div>

            <!-- 描述区域 -->
            <div v-if="learnInfo.desc || learnInfo.spell_pic_uuid" class="description-area">
                <img v-if="learnInfo.spell_pic_uuid" :src="getFullImgPath(learnInfo.spell_pic_uuid)" class="desc-img" />
                <p v-if="learnInfo.desc" class="desc-text">{{ learnInfo.desc }}</p>
            </div>

            <!-- 视频区域 -->
            <div class="video-area">
                <!-- 左侧装饰 -->
                <div class="left-decor">
                    <div class="decor-line"></div>
                    <div class="decor-dots">
                        <span class="dot dot-green"></span>
                        <span class="dot dot-yellow"></span>
                    </div>
                    <img src="/bg-person-yellow.png" alt="" class="mascot" />
                </div>

                <!-- 示例视频 -->
                <div class="video-box sample-video">
                    <VideoPlayer v-if="learnInfo.video_uuid" :src="getFullVideoPath(learnInfo.video_uuid)" />
                    <div v-else class="video-placeholder">
                        <span class="play-icon">▶</span>
                    </div>
                </div>

                <!-- 分隔装饰 -->
                <div class="middle-decor">
                    <div class="decor-line-vertical"></div>
                    <span class="dot dot-yellow"></span>
                </div>

                <!-- 录制区域 -->
                <div class="video-box recorder-box">
                    <video ref="recorderVideo" class="recorder-video" playsinline autoplay muted />
                    
                    <!-- 状态遮罩 -->
                    <div v-if="recordingState === 'scoring'" class="overlay">
                        <div class="spinner"></div>
                        <p>正在检测...</p>
                    </div>
                    <div v-else-if="recordingState === 'uploading'" class="overlay">
                        <div class="spinner"></div>
                        <p>正在提交...</p>
                    </div>

                    <!-- 录制中指示 -->
                    <div v-if="recordingState === 'recording'" class="recording-badge">● REC</div>
                </div>
            </div>

            <!-- 检测结果 -->
            <div v-if="recordingState === 'scored' && scoreDetail" class="score-result">
                <div class="result-content">
                    <span v-if="scoreDetail.passed" class="result-text result-pass">✓ 恭喜你通过啦！</span>
                    <span v-else class="result-text result-fail">✗ 很遗憾，再接再厉！</span>
                </div>
                <button class="btn-retry" @click="startRecording">重新录制</button>
            </div>

            <!-- 相关内容 -->
            <div v-if="learnInfo.relation_chars && learnInfo.relation_chars.length > 0" class="relation-area">
                <div class="relation-groups">
                    <RelationGroup
                        v-for="item in learnInfo.relation_chars"
                        :key="item.name"
                        :src="getFullVideoPath(item.video_uuid)"
                        :spells="item.spells"
                        :name="item.name"
                    ></RelationGroup>
                </div>
            </div>
        </div>

        <!-- 波浪装饰 -->
        <div class="wave-decoration">
            <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
                <path d="M0,60 C300,120 600,0 900,60 C1050,90 1150,80 1200,60 L1200,120 L0,120 Z" fill="#a8e6cf" opacity="0.6"/>
                <path d="M0,80 C200,40 500,100 800,60 C1000,30 1100,50 1200,40 L1200,120 L0,120 Z" fill="#56c596" opacity="0.8"/>
            </svg>
        </div>

        <!-- 下一个按钮 -->
        <div class="next-container">
            <button class="next-button" @click="jumpToNext">下一个</button>
        </div>
    </section>
</template>

<style lang="scss" scoped>
@use "@/styles/learn.scss" as *;

.learn-page {
    @include section-container;
    display: flex;
    flex-direction: column;
    padding: 0.5rem;
    gap: 0;
}

/* 主卡片 */
.main-card {
    background: linear-gradient(180deg, #f9fff7 0%, #f0f9ed 100%);
    border: 3px solid #b8e094;
    border-radius: 16px;
    padding: 1.2rem 1.5rem;
    position: relative;
    flex: 1;
    display: flex;
    flex-direction: column;
}

/* 顶部区域 */
.card-header {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
}

.star-icon {
    color: #8bc34a;
    font-size: 2.5rem;
    line-height: 1;
    text-shadow: 0 2px 4px rgba(139, 195, 74, 0.3);
}

.content-card {
    background: #fff;
    border: 3px solid #c4e7a2;
    border-radius: 20px;
    padding: 0.8rem 1.2rem;
    display: flex;
    align-items: center;
    gap: 0.8rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);

    .content-text {
        font-size: 1.6rem;
        font-weight: 700;
        color: #333;
    }

    .audio-btn {
        flex-shrink: 0;
    }
}

.control-buttons {
    display: flex;
    gap: 0.8rem;
    margin-left: auto;

    button {
        padding: 0.6rem 1.5rem;
        border: none;
        border-radius: 20px;
        font-size: 1rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;

        &:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        &:not(:disabled):hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
    }

    .btn-start {
        background: linear-gradient(135deg, #7dd87d, #5cb85c);
        color: #fff;
    }

    .btn-stop {
        background: linear-gradient(135deg, #78d5d5, #5bc0c0);
        color: #fff;
    }
}

/* 拼音行 */
.pinyin-row {
    margin-left: 3.5rem;
    margin-top: 0.5rem;

    .pinyin-text {
        font-size: 1.2rem;
        font-style: italic;
        
        :deep(span) {
            font-size: 1.2rem;
            margin: 0 2px;
        }
    }
}

/* 描述区域 */
.description-area {
    display: flex;
    align-items: flex-start;
    gap: 2rem;
    margin-top: 1rem;
    margin-left: 3.5rem;
    padding: 1rem;
    background: rgba(255, 255, 255, 0.6);
    border-radius: 12px;

    .desc-img {
        width: 120px;
        height: 120px;
        border-radius: 12px;
        object-fit: cover;
        border: 2px solid #c4e7a2;
    }

    .desc-text {
        flex: 1;
        font-size: 1rem;
        line-height: 1.8;
        color: #555;
        margin: 0;
    }
}

/* 视频区域 */
.video-area {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-top: 1rem;
    flex: 1;
}

.left-decor {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    width: 80px;

    .decor-line {
        width: 2px;
        height: 60px;
        background: linear-gradient(180deg, #b8e094, #8bc34a);
    }

    .decor-dots {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;

        &.dot-green { background: #8bc34a; }
        &.dot-yellow { background: #f9a825; }
    }

    .mascot {
        width: 70px;
        height: auto;
        margin-top: 0.5rem;
    }
}

.video-box {
    width: 520px;
    height: 390px;
    background: #3a3a3a;
    border-radius: 16px;
    border: 3px solid #9e9e9e;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;

    :deep(.video-js) {
        width: 100% !important;
        height: 100% !important;
        border-radius: 12px;
    }

    :deep(video) {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
}

.video-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;

    .play-icon {
        font-size: 3rem;
        color: rgba(255, 255, 255, 0.8);
    }
}

.middle-decor {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;

    .decor-line-vertical {
        width: 2px;
        height: 100px;
        background: linear-gradient(180deg, #b8e094, transparent);
    }

    .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #f9a825;
    }
}

.recorder-box {
    border-color: #b8e094;

    .recorder-video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        background: #3a3a3a;
        transform: scaleX(-1);
    }

    .overlay {
        position: absolute;
        inset: 0;
        background: rgba(255, 255, 255, 0.9);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        color: #4caf50;
        font-weight: 600;
    }

    .spinner {
        width: 36px;
        height: 36px;
        border: 3px solid #c8e6c9;
        border-top-color: #4caf50;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    .recording-badge {
        position: absolute;
        top: 10px;
        right: 10px;
        background: #e53935;
        color: #fff;
        padding: 4px 10px;
        border-radius: 4px;
        font-size: 0.8rem;
        font-weight: bold;
        animation: blink 1s ease-in-out infinite;
    }
}

/* 检测结果 */
.score-result {
    margin-top: 1rem;
    padding: 1rem 1.5rem;
    background: #f1f8e9;
    border-radius: 12px;
    border: 2px solid #c5e1a5;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .result-content {
        display: flex;
        align-items: center;
    }

    .result-text {
        font-size: 1.2rem;
        font-weight: 600;

        &.result-pass {
            color: #4caf50;
        }

        &.result-fail {
            color: #f44336;
        }
    }

    .btn-retry {
        padding: 8px 20px;
        background: #ffc107;
        color: #333;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-size: 0.95rem;

        &:hover {
            background: #ffb300;
        }
    }
}

/* 相关内容区域 */
.relation-area {
    margin-top: 1rem;
    padding: 1rem;
    background: rgba(255, 255, 255, 0.4);
    border-radius: 12px;

    .relation-groups {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
    }
}

/* 波浪装饰 */
.wave-decoration {
    height: 80px;
    margin-top: auto;

    svg {
        width: 100%;
        height: 100%;
    }
}

/* 下一个按钮 */
.next-container {
    display: flex;
    justify-content: flex-end;
    padding: 0.5rem 0;

    .next-button {
        padding: 10px 24px;
        font-size: 1rem;
        background: linear-gradient(135deg, #7dd87d, #5cb85c);
        color: #fff;
        border: none;
        border-radius: 20px;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.2s;

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
    }
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

@keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
}
</style>
