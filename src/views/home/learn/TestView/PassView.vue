<script setup>
import CicadaBackground from "@/components/global/CicadaBackground.vue";

const emit = defineEmits(["next", "back"]);
function handleNext() {
    emit("next");
}

function handleBack() {
    emit("back");
}
</script>

<template>
    <section>
        <CicadaBackground />
        <div>
            <h1>成功过关！还可以更好哦！</h1>
            <img src="/bg-person-yellow.png" />
            <div class="button-group">
                <button @click="handleNext">继续学习</button>
                <button @click="handleBack">查看题目</button>
            </div>
        </div>
    </section>
</template>

<style lang="scss" scoped>
@use "@/styles/learn.scss" as *;

section {
    @include section-container;
    @include test-result;
}
</style>
