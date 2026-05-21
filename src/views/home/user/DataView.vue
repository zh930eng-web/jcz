<script setup>
import { getSidebarReq } from "@/apis/learn/sidebar";
import { getTimeReq } from "@/apis/learn/time";
import ProgressInfo from "@/components/home/ProgressInfo.vue";
import * as echarts from "echarts";
import { computed, onMounted, onUnmounted, ref, shallowRef } from "vue";

const realTime = ref(0);
const totalLearnTime = ref("");
const chart = shallowRef(null);
const rawElementList = ref([]);
const rawCharList = ref([]);
const rawSentenceList = ref([]);
const flatElementList = computed(() => {
    const res = [];
    rawElementList.value.forEach((item) => {
        item.data.forEach((subItem) => {
            res.push(subItem);
        });
    });
    return res;
});
const flatCharList = computed(() => {
    const res = [];
    rawCharList.value.forEach((item) => {
        item.data.forEach((subItem) => {
            res.push(subItem);
        });
    });
    return res;
});
const flatSentenceList = computed(() => {
    const res = [];
    rawSentenceList.value.forEach((item) => {
        item.data.forEach((subItem) => {
            res.push(subItem);
        });
    });
    return res;
});
const totalLearnedElement = computed(() => flatElementList.value.filter((item) => item.learned).length);
const totalLearnedChar = computed(() => flatCharList.value.filter((item) => item.learned).length);
const totalLearnedSentence = computed(() => flatSentenceList.value.filter((item) => item.learned).length);

function formatDate(date) {
    const year = date.getFullYear();
    const month = `0${date.getMonth() + 1}`.slice(-2);
    const day = `0${date.getDate()}`.slice(-2);
    return `${year}-${month}-${day}`;
}

function processAPIData(data) {
    const today = new Date();
    const dateMap = new Map();

    // 把API返回的数据转成Map，方便查找
    data.forEach((item) => {
        const dateStr = formatDate(
            new Date(
                parseInt(item.time_int.toString().substring(0, 4)),
                parseInt(item.time_int.toString().substring(4, 6)) - 1,
                parseInt(item.time_int.toString().substring(6, 8))
            )
        );
        dateMap.set(dateStr, Math.round(item.learn_time / 60));
    });

    // 生成最近30天的学习数据
    const datasetSource = [["", "学习时长"]];
    for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateStr = formatDate(date);
        datasetSource.push([dateStr, dateMap.get(dateStr) || 0]);
    }

    return datasetSource;
}

async function fetchElementList() {
    const res = await getSidebarReq("element");
    if (res) {
        rawElementList.value = res;
    }
}

async function fetchCharList() {
    const res = await getSidebarReq("char");
    if (res) {
        rawCharList.value = res;
    }
}

async function fetchSentenceList() {
    const res = await getSidebarReq("sentence");
    if (res) {
        rawSentenceList.value = res;
    }
}

/** @type EChartsOption */
const options = {
    dataset: {
        source: [],
    },
    legend: {},
    tooltip: {},
    xAxis: {
        type: "time",
    },
    yAxis: {
        type: "value",
        axisLabel: {
            formatter: "{value} mins",
        },
    },
    series: [
        {
            type: "line",
            smooth: true,
            lineStyle: {
                color: "#49CECE",
                width: 4,
            },
            areaStyle: {
                color: "#49CECE",
                opacity: 0.2,
            },
            symbol: "emptyCircle",
            symbolSize: 8,
            showSymbol: true,
            itemStyle: {
                color: "#49CECE",
            },
        },
    ],
};

function fetchAndSetData() {
    getTimeReq({ page_idx: 1, page_size: 30 })
        .then((response) => {
            if (response) {
                const datasetSource = processAPIData(response);
                const today = new Date();
                const todayStr = formatDate(today);
                realTime.value = datasetSource.find((item) => item[0] === todayStr)?.[1] || 0;

                // 更新图表数据
                options.dataset.source = datasetSource;
                chart.value.setOption(options);
            }
        })
        .catch((error) => {
            console.error("Failed to fetch data", error);
        });
}

function fetchTotalLearnTime() {
    getTimeReq({ page_idx: 1, page_size: 200 })
        .then((response) => {
            if (response) {
                const totalSeconds = response.reduce((sum, item) => sum + item.learn_time, 0);
                const totalHours = totalSeconds / 3600;
                if (totalHours > 100) {
                    totalLearnTime.value = `${(totalHours / 24).toFixed(1).replace(/\.0$/, "")} 天`;
                } else {
                    totalLearnTime.value = `${totalHours.toFixed(2).replace(/\.?0+$/, "")} 小时`;
                }
            }
        })
        .catch((error) => {
            console.error("Failed to fetch total learn time", error);
        });
}

function chartResize() {
    if (!chart.value) return;
    chart.value.resize();
}

onMounted(() => {
    chart.value = echarts.init(document.querySelector(".time-chart"));
    window.addEventListener("resize", chartResize);
    fetchAndSetData();
    fetchTotalLearnTime();
    fetchElementList();
    fetchCharList();
    fetchSentenceList();
});

onUnmounted(() => {
    chart.value.dispose();
    window.removeEventListener("resize", chartResize);
});
</script>

<template>
    <section>
        <div class="today-data">
            <h1>今日学习</h1>
            <ul>
                <li>
                    <span>今日学习时长</span>
                    <span>{{ realTime }}分钟</span>
                </li>
                <li>
                    <span>累计学会音素</span>
                    <span>{{ totalLearnedElement }}个</span>
                </li>
                <li>
                    <span>累计学习单字</span>
                    <span>{{ totalLearnedChar }}个</span>
                </li>
                <li>
                    <span>累计学习词语</span>
                    <span>0个</span>
                </li>
                <li>
                    <span>累计学习句子</span>
                    <span>{{ totalLearnedSentence }}个</span>
                </li>
                <li>
                    <span>累计学习时长</span>
                    <span>{{ totalLearnTime }}</span>
                </li>
            </ul>
        </div>
        <div class="time-board">
            <h1>时间看板</h1>
            <div class="time-chart"></div>
        </div>
        <div class="progress-data">
            <h1>学习总进度</h1>
            <div>
                <ProgressInfo
                    label="音素"
                    :size="25"
                    width="100%"
                    :percentage="Math.floor((totalLearnedElement / flatElementList.length) * 100)"
                />
                <ProgressInfo
                    label="单字"
                    :size="25"
                    width="100%"
                    :percentage="Math.floor((totalLearnedChar / flatCharList.length) * 100)"
                />
                <ProgressInfo label="词语" :size="25" width="100%" :percentage="0" />
                <ProgressInfo
                    label="句子"
                    :size="25"
                    width="100%"
                    :percentage="flatSentenceList.length ? Math.floor((totalLearnedSentence / flatSentenceList.length) * 100) : 0"
                />
            </div>
        </div>
    </section>
</template>

<style lang="scss" scoped>
@use "@/styles/user.scss" as *;

@include section-container;

section {
    div:not(:first-child) {
        margin: 2rem 0;
    }

    .today-data {
        width: 100%;

        ul {
            display: flex;
            flex-wrap: wrap;
            list-style-type: none;
            justify-content: space-between;
            padding: 0;

            li {
                display: flex;
                flex-direction: column;
                gap: 1rem;

                span:first-child {
                    border-radius: 0.5rem;
                    padding: 0.6rem 1.2rem;
                }

                span:last-child {
                    text-align: center;
                }
            }

            li:nth-of-type(odd) span:first-child {
                background-color: $background-yellow-light;
            }

            li:nth-of-type(even) span:first-child {
                background-color: $background-base-light;
            }
        }
    }

    .time-board {
        width: 100%;
        margin-bottom: 0 !important;

        .time-chart {
            width: 100%;
            height: 30rem;
        }
    }

    .progress-data {
        width: 100%;
    }
}
</style>
