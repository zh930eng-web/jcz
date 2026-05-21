<script setup>
import { setLearnInfoReq } from "@/apis/learn/learn";
import RadioButton from "@/components/home/learn/RadioButton.vue";
import VideoPlayer from "@/components/home/learn/VideoPlayer.vue";
import StarIcon from "@/components/icons/StarIcon.vue";
import { useParams } from "@/composables/useParams";
import { formatNumber } from "@/utils/num";
import { getFullVideoPath, typeMap, UITypeMap } from "@/utils/path";
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import AllRightView from "./AllRightView.vue";
import FailView from "./FailView.vue";
import PassView from "./PassView.vue";

const activeView = ref("test");
const currentTestIndex = ref(0);
const currentTestInfo = computed(() => {
    if (props.testInfo) {
        return props.testInfo[currentTestIndex.value];
    } else {
        return null;
    }
});
const nextInfo = ref(null);
const choseStatus = ref([]);
const choices = ref([]);
const choicesPrefix = {
    0: "A",
    1: "B",
    2: "C",
    3: "D",
};
const { routeName } = useParams();
const route = useRoute();
const router = useRouter();

const props = defineProps(["testInfo"]);

function handleChoose(name) {
    if (choseStatus.value[currentTestIndex.value]) return;
    choseStatus.value[currentTestIndex.value] = true;
    choices.value[currentTestIndex.value] = name;
}

function handleBack() {
    if (currentTestIndex.value === 0) {
        return;
    } else {
        currentTestIndex.value--;
    }
}

async function handleNext() {
    if (currentTestIndex.value === props.testInfo.length - 1) {
        // 处理做完题目的情况
        const result = calcResult();
        // 提交结果
        await submitResult();
        activeView.value = result;
    } else {
        currentTestIndex.value++;
    }
}

function calcResult() {
    const totalLength = props.testInfo.length;
    let correctCount = choices.value.filter((choice, index) => {
        return choice === props.testInfo[index].name;
    }).length;

    if (correctCount === totalLength) {
        return "test-allRight";
    } else if (correctCount >= Math.floor(totalLength * 0.6)) {
        return "test-pass";
    } else {
        return "test-fail";
    }
}

async function submitResult() {
    const type = typeMap[routeName.value];
    const name = route.query.name;
    const res = await setLearnInfoReq({ name, type, is_checkpoint: true });
    if (!res) return;
    nextInfo.value = res;
}

function jumpToNext() {
    if (!nextInfo.value) return;
    router.push({ name: routeName.value, query: { name: nextInfo.value.next } });
}

function goBackTest() {
    activeView.value = "test";
    currentTestIndex.value = 0;
}

// 判断选项状态
function getOptionStatus(choice) {
    const hasChosen = choseStatus.value[currentTestIndex.value];
    const userChoice = choices.value[currentTestIndex.value];
    const correctAnswer = currentTestInfo.value?.name;
    
    if (!hasChosen) return 'default';
    
    // 正确答案显示为绿色
    if (choice.name === correctAnswer) return 'correct';
    
    // 用户选择的错误答案显示为红色
    if (choice.name === userChoice && userChoice !== correctAnswer) return 'error';
    
    return 'default';
}
</script>
<template>
    <AllRightView v-if="activeView === 'test-allRight'" @next="jumpToNext" @back="goBackTest" />
    <PassView v-else-if="activeView === 'test-pass'" @next="jumpToNext" @back="goBackTest" />
    <FailView v-else-if="activeView === 'test-fail'" @back="goBackTest" />
    <section v-else class="test-page">
        <StarIcon class="star-icon"></StarIcon>
        
        <header class="test-header">
            <h1>题目{{ formatNumber(currentTestIndex + 1) }}</h1>
            <p>请选出下方唇语对应的<span class="highlight">{{ UITypeMap[routeName] }}</span></p>
        </header>
        
        <main class="test-main">
            <div class="test-content">
                <!-- 视频区域 -->
                <div class="video-section">
                    <div v-if="currentTestInfo" class="test-video">
                        <VideoPlayer :src="getFullVideoPath(currentTestInfo.video_uuid)"></VideoPlayer>
                    </div>
                </div>
                
                <!-- 选项区域 -->
                <div class="options-section">
                    <div v-if="currentTestInfo" class="options-grid">
                        <button
                            v-for="(choice, index) in currentTestInfo.options"
                            :key="choice.name"
                            class="option-btn"
                            :class="getOptionStatus(choice)"
                            :disabled="choseStatus[currentTestIndex]"
                            @click="handleChoose(choice.name)"
                        >
                            {{ choicesPrefix[index] }}. {{ choice.name }}
                        </button>
                    </div>
                    
                    <!-- 导航按钮 -->
                    <div class="nav-buttons">
                        <button class="nav-btn prev-btn" @click="handleBack">上一题</button>
                        <button class="nav-btn next-btn" @click="handleNext">下一题</button>
                    </div>
                </div>
            </div>
        </main>
        
        <!-- 波浪装饰 -->
        <div class="wave-decoration">
            <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
                <path d="M0,60 C300,120 600,0 900,60 C1050,90 1150,80 1200,60 L1200,120 L0,120 Z" fill="#a8e6cf" opacity="0.6"/>
                <path d="M0,80 C200,40 500,100 800,60 C1000,30 1100,50 1200,40 L1200,120 L0,120 Z" fill="#56c596" opacity="0.8"/>
            </svg>
        </div>
    </section>
</template>

<style lang="scss" scoped>
@use "@/styles/learn.scss" as *;

.test-page {
    @include section-container;
    display: flex;
    flex-direction: column;
    position: relative;
    background: linear-gradient(180deg, #f9fff7 0%, #f0f9ed 100%);
    overflow: hidden;
}

.star-icon {
    position: absolute;
    right: 2rem;
    top: 1.5rem;
    width: 50px;
    height: 50px;
    color: #ffd54f;
    z-index: 10;
}

.test-header {
    padding: 1.5rem 3rem;
    text-align: center;
    
    h1 {
        font-size: 2rem;
        font-weight: 700;
        color: #333;
        margin: 0 0 0.5rem 0;
    }
    
    p {
        font-size: 1.1rem;
        color: #666;
        margin: 0;
        
        .highlight {
            color: #4fc3f7;
            font-weight: 600;
        }
    }
}

.test-main {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem 3rem 2rem;
}

.test-content {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 4rem;
}

.video-section {
    flex-shrink: 0;
    
    .test-video {
        width: 480px;
        height: 360px;
        background: #666;
        border-radius: 16px;
        overflow: hidden;
        border: 3px solid #9e9e9e;
        
        :deep(.video-js) {
            width: 100% !important;
            height: 100% !important;
        }
        
        :deep(video) {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    }
}

.options-section {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.options-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.2rem;
}

.option-btn {
    padding: 1rem 2rem;
    font-size: 1.3rem;
    font-weight: 500;
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.2s;
    text-align: center;
    min-width: 160px;
    
    &.default {
        background: #fff;
        border: 2px solid #e0e0e0;
        color: #333;
        
        &:hover:not(:disabled) {
            border-color: #4fc3f7;
            background: #f0faff;
        }
    }
    
    &.correct {
        background: linear-gradient(135deg, #7dd87d, #5cb85c);
        border: 2px solid #5cb85c;
        color: #fff;
    }
    
    &.error {
        background: linear-gradient(135deg, #ff6b6b, #e53935);
        border: 2px solid #e53935;
        color: #fff;
    }
    
    &:disabled {
        cursor: default;
        
        &.default {
            opacity: 0.6;
        }
    }
}

.nav-buttons {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
}

.nav-btn {
    padding: 0.7rem 2rem;
    font-size: 1rem;
    font-weight: 500;
    border: none;
    border-radius: 20px;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
}

.prev-btn {
    background: linear-gradient(135deg, #4dd0e1, #26c6da);
    color: #fff;
}

.next-btn {
    background: linear-gradient(135deg, #4dd0e1, #26c6da);
    color: #fff;
}

.wave-decoration {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 80px;
    pointer-events: none;
    
    svg {
        width: 100%;
        height: 100%;
    }
}
</style>
