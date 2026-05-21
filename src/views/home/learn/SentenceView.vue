<script setup>
import { getLearnInfoReq, setLearnInfoReq } from "@/apis/learn/learn";
import { postVideoReq } from "@/apis/learn/video";
import { postAIEvaluationReq, getAIImageReq } from "@/apis/learn/ai";
import AudioPlayer from "@/components/home/learn/AudioPlayer.vue";
import VideoPlayer from "@/components/home/learn/VideoPlayer.vue";
import PinYin from "@/components/home/learn/PinYin.vue";
import { getCheckpointInfoReq } from "@/apis/learn/checkpoint";
import { postTimeReq } from "@/apis/learn/time";
import { getFullAudioPath, getFullVideoPath } from "@/utils/path";
import { ElMessage } from "element-plus";
import { onMounted, onUnmounted, ref, watchEffect, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import TestView from "./TestView/TestView.vue";

const intervalId = ref(null);
const activeView = ref("learn");
const learnInfo = ref({
    id: 0,
    name: "",
    desc: "",
    spells: "",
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
const recordedUrl = ref("");
const recordingState = ref("idle"); // idle | recording | uploading | scoring | scored
const scoreDetail = ref(null);
const aiScoreList = ref([]);  // AI评分结果列表

// AI生图相关
const showAIImageModal = ref(false);  // 是否显示AI图片弹窗
const aiImageUrl = ref("");           // AI生成的图片URL
const aiImageLoading = ref(false);    // 图片加载中

const detectionLoadingText = ref("正在检测...");

// 计算平均分
const averageScore = computed(() => {
    if (aiScoreList.value.length === 0) return 0;
    const total = aiScoreList.value.reduce((sum, item) => sum + item.score, 0);
    return Math.round(total / aiScoreList.value.length);
});

watchEffect(async() => {
    // 当路径 name 参数变化时，请求学习信息或者测试题信息
    const name = route.query.name;
    resetState();
    if (!name) return;
    if (isNaN(Number(name))) {
        activeView.value = "learn";
        const res = await getLearnInfoReq({ name, type: "sentence" });
        console.log("Sentence learn info response:", res);
        learnInfo.value = res;
        // 确保摄像头已初始化
        if (!cameraStream.value) {
            initCamera();
        }
    } else {
        activeView.value = "test";
        const res = await getCheckpointInfoReq({ name, type: "sentence" });
        testInfo.value = res;
    }
});

// 判断是否为做题的页面
watchEffect(() => {
    if (route.query.name && !isNaN(Number(route.query.name))) {
        activeView.value = "test";
    }
});

function resetState() {
    recordingState.value = "idle";
    recordedBlobs.value = [];
    recordedUrl.value = "";
    scoreDetail.value = null;
    aiScoreList.value = [];
    aiImageUrl.value = "";
    showAIImageModal.value = false;
    // 不停止摄像头，保持预览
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

async function startRecording() {
    try {
        recordedBlobs.value = [];
        scoreDetail.value = null;
        aiScoreList.value = [];
        recordedUrl.value = "";
        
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
        recordedUrl.value = URL.createObjectURL(blob);
        await submitVideo(blob);
        // 不停止摄像头，保持预览
    };
}

async function submitVideo(blob) {
    try {
        detectionLoadingText.value = "正在检测...";
        recordingState.value = "scoring";
        
        // 1. 上传视频进行唇形检测
        const formData = new FormData();
        formData.append("video", blob, "video.webm");
        formData.append("name", route.query.name || learnInfo.value.name || "");

        const res = await postVideoReq(formData);
        
        // 2. 提取音频并调用AI评分
        detectionLoadingText.value = "AI评分中...";
        await submitAudioForAIScore(blob);
        
        // 3. 处理唇形检测结果
        if (res.same === true) {
            ElMessage.success("恭喜你通过啦！");
            scoreDetail.value = { overall: 100, passed: true };
        } else {
            ElMessage.warning("很遗憾，再接再厉！");
            scoreDetail.value = { overall: 0, passed: false };
        }
        recordingState.value = "scored";
    } catch (error) {
        recordingState.value = "idle";
        ElMessage.error("检测失败，请稍后再试");
        console.error("upload video error: ", error);
    }
}

// 提取音频并提交AI评分
async function submitAudioForAIScore(videoBlob) {
    try {
        // 从视频中提取音频
        const audioBlob = await extractAudioFromVideo(videoBlob);
        
        const formData = new FormData();
        formData.append("audio", audioBlob, "audio.webm");
        formData.append("name", route.query.name || learnInfo.value.name || "");
        
        const res = await postAIEvaluationReq(formData);
        
        // 解析AI评分结果
        if (res.code === 200 && res.data) {
            aiScoreList.value = res.data;
            
            // 4. AI评分完成后，调用AI生图
            detectionLoadingText.value = "AI生图中...";
            await fetchAIImage();
        }
    } catch (error) {
        console.error("AI评分失败:", error);
        // AI评分失败不影响主流程
    }
}

// 调用AI生图接口
async function fetchAIImage() {
    try {
        aiImageLoading.value = true;
        const text = route.query.name || learnInfo.value.name || "";
        const score = averageScore.value;
        
        const res = await getAIImageReq({ text, score });
        
        if (res.code === 200 && res.data?.image) {
            aiImageUrl.value = res.data.image;
            // 显示弹窗
            showAIImageModal.value = true;
        }
    } catch (error) {
        console.error("AI生图失败:", error);
    } finally {
        aiImageLoading.value = false;
    }
}

// 关闭AI图片弹窗
function closeAIImageModal() {
    showAIImageModal.value = false;
}

// 从视频Blob中提取音频
async function extractAudioFromVideo(videoBlob) {
    return new Promise((resolve, reject) => {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const reader = new FileReader();
        
        reader.onload = async () => {
            try {
                const arrayBuffer = reader.result;
                const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
                
                // 将AudioBuffer转换为WAV Blob
                const wavBlob = audioBufferToWav(audioBuffer);
                resolve(wavBlob);
            } catch (error) {
                // 如果无法提取，直接使用原视频文件（后端可能可以处理）
                console.warn("无法提取音频，使用原视频文件:", error);
                resolve(videoBlob);
            }
        };
        
        reader.onerror = () => {
            // 失败时使用原视频
            resolve(videoBlob);
        };
        
        reader.readAsArrayBuffer(videoBlob);
    });
}

// 将AudioBuffer转换为WAV格式
function audioBufferToWav(audioBuffer) {
    const numChannels = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const format = 1; // PCM
    const bitDepth = 16;
    
    const bytesPerSample = bitDepth / 8;
    const blockAlign = numChannels * bytesPerSample;
    
    const samples = audioBuffer.length;
    const dataSize = samples * blockAlign;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);
    
    // WAV header
    writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeString(view, 8, "WAVE");
    writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, format, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    writeString(view, 36, "data");
    view.setUint32(40, dataSize, true);
    
    // Write audio data
    const offset = 44;
    const channelData = [];
    for (let i = 0; i < numChannels; i++) {
        channelData.push(audioBuffer.getChannelData(i));
    }
    
    for (let i = 0; i < samples; i++) {
        for (let channel = 0; channel < numChannels; channel++) {
            const sample = Math.max(-1, Math.min(1, channelData[channel][i]));
            const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
            view.setInt16(offset + (i * numChannels + channel) * bytesPerSample, intSample, true);
        }
    }
    
    return new Blob([buffer], { type: "audio/wav" });
}

function writeString(view, offset, string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

async function jumpToNext() {
    const name = learnInfo.value.name;
    const res = await setLearnInfoReq({ name, type: "sentence", is_checkpoint: false });
    if (!res) return;
    router.push({ name: "sentence", query: { name: res.next } });
}

// 根据分数返回对应的样式类名
function getScoreClass(score) {
    if (score >= 90) return "score-excellent";
    if (score >= 70) return "score-good";
    if (score >= 60) return "score-pass";
    return "score-fail";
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
    <section v-else class="sentence-page">
        <!-- 主卡片 -->
        <div class="main-card">
            <!-- 顶部：星星 + 句子卡片 + 按钮 -->
            <div class="card-header">
                <div class="star-icon">★</div>
                <div class="sentence-card">
                    <span class="sentence-text">{{ learnInfo.name }}</span>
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

            <!-- 中间：视频区域 -->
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
                        <p>{{ detectionLoadingText }}</p>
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

            <!-- AI评分结果 -->
            <div v-if="aiScoreList.length > 0" class="ai-score-result">
                <div class="ai-score-header">
                    <span class="ai-label">🎯 AI语音评分</span>
                </div>
                <div class="ai-score-list">
                    <div 
                        v-for="(item, index) in aiScoreList" 
                        :key="index" 
                        class="ai-score-item"
                        :class="getScoreClass(item.score)"
                    >
                        <span class="item-text">{{ item.text }}</span>
                        <span class="item-score">{{ item.score }}分</span>
                    </div>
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

        <!-- AI生图弹窗 -->
        <div v-if="showAIImageModal" class="ai-image-modal" @click.self="closeAIImageModal">
            <div class="modal-content">
                <button class="modal-close" @click="closeAIImageModal">✕</button>
                <div class="modal-header">
                    <span class="modal-title">🎨 AI为你生成的图片</span>
                    <span class="modal-score">得分: {{ averageScore }}分</span>
                </div>
                <div class="modal-body">
                    <img v-if="aiImageUrl" :src="aiImageUrl" alt="AI生成图片" class="ai-image" />
                    <div v-else class="image-loading">
                        <div class="spinner"></div>
                        <p>图片生成中...</p>
                    </div>
                </div>
                <div class="modal-footer">
                    <span class="modal-tip">点击空白处或关闭按钮查看评分结果</span>
                </div>
            </div>
        </div>
    </section>
</template>

<style lang="scss" scoped>
@use "@/styles/learn.scss" as *;

.sentence-page {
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

.sentence-card {
    background: #fff;
    border: 3px solid #c4e7a2;
    border-radius: 20px;
    padding: 0.8rem 1.2rem;
    display: flex;
    align-items: center;
    gap: 0.8rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);

    .sentence-text {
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
        transform: scaleX(-1);  /* 水平翻转，解除镜像 */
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

/* AI评分结果 */
.ai-score-result {
    margin-top: 1rem;
    padding: 1rem;
    background: #e3f2fd;
    border-radius: 12px;
    border: 2px solid #90caf9;

    .ai-score-header {
        margin-bottom: 0.8rem;

        .ai-label {
            font-size: 1rem;
            font-weight: 600;
            color: #1976d2;
        }
    }

    .ai-score-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }

    .ai-score-item {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        padding: 6px 12px;
        border-radius: 8px;
        font-size: 0.95rem;

        .item-text {
            font-weight: 500;
        }

        .item-score {
            font-weight: 700;
            font-size: 0.85rem;
        }

        &.score-excellent {
            background: #c8e6c9;
            color: #2e7d32;
        }

        &.score-good {
            background: #b2ebf2;
            color: #00838f;
        }

        &.score-pass {
            background: #ffe0b2;
            color: #e65100;
        }

        &.score-fail {
            background: #ffcdd2;
            color: #c62828;
        }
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

/* AI生图弹窗 */
.ai-image-modal {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    animation: fadeIn 0.3s ease;
}

.modal-content {
    background: #fff;
    border-radius: 16px;
    padding: 1.5rem;
    max-width: 500px;
    width: 90%;
    max-height: 80vh;
    overflow: auto;
    position: relative;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.3s ease;
}

.modal-close {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 32px;
    height: 32px;
    border: none;
    background: #f5f5f5;
    border-radius: 50%;
    font-size: 1.2rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #666;
    transition: all 0.2s;

    &:hover {
        background: #e0e0e0;
        color: #333;
    }
}

.modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
    padding-right: 2rem;

    .modal-title {
        font-size: 1.2rem;
        font-weight: 600;
        color: #333;
    }

    .modal-score {
        background: linear-gradient(135deg, #4caf50, #8bc34a);
        color: #fff;
        padding: 4px 12px;
        border-radius: 12px;
        font-size: 0.9rem;
        font-weight: 600;
    }
}

.modal-body {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 200px;

    .ai-image {
        max-width: 100%;
        max-height: 400px;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }

    .image-loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        color: #4caf50;

        .spinner {
            width: 48px;
            height: 48px;
            border: 4px solid #c8e6c9;
            border-top-color: #4caf50;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
    }
}

.modal-footer {
    margin-top: 1rem;
    text-align: center;

    .modal-tip {
        color: #999;
        font-size: 0.85rem;
    }
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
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
