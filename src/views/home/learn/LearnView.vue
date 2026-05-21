<script setup>
import SideBar from "@/components/home/SideBar.vue";
</script>

<template>
    <div class="learn-container">
        <SideBar />
        <div class="main-panel">
            <RouterView />
        </div>
    </div>
</template>

<style lang="scss" scoped>
.learn-container {
    width: 100%;
    height: calc(100% - 4rem);
    display: flex;
    gap: 1rem;
    padding: 0 1rem 1rem 1rem;
}

.main-panel {
    flex: 1;
    min-width: 0;
    height: 100%;
    overflow: auto;
}
</style>
