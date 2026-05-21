<script setup>
import CicadaBackground from "@/components/global/CicadaBackground.vue";
</script>

<template>
    <section>
        <div class="cicada-container">
            <CicadaBackground />
            <RouterView></RouterView>
        </div>
    </section>
</template>

<style lang="scss" scoped>
@use "@/styles/user.scss" as *;

@include section-container;

section {
    padding-top: 0;

    & > div:first-child {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;

        :deep(.form-container) {
            overflow: scroll;
        }
    }
}
</style>
