<script setup>
import CicadaBackground from "@/components/global/CicadaBackground.vue";

const emit = defineEmits(["back"]);

function handleBack() {
    emit("back");
}
</script>

<template>
    <section>
        <CicadaBackground />
        <div>
            <h1>很遗憾，未通过测试。再去温习一下再来吧！</h1>
            <img src="/bg-person-blue.png" />
            <div class="button-group">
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
