<script setup>
import HomeHeader from "@/components/home/HomeHeader.vue";
import RowDivider from "@/components/global/RowDivider.vue";
</script>

<template>
    <HomeHeader />
    <RowDivider />
    <RouterView></RouterView>
</template>

<style lang="scss" scoped></style>
