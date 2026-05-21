<script setup>
import UserNav from "@/components/home/user/UserNav.vue";
</script>

<template>
    <div>
        <UserNav />
        <RouterView />
        <div class="right">
            <img src="/bg-cicada-icon.png" />
        </div>
    </div>
</template>

<style lang="scss" scoped>
@use "@/styles/user.scss" as *;

div {
    position: relative;
    width: 100%;
    height: 100%;
    display: inline-block;

    .right {
        position: absolute;
        right: 0;
        top: 0;
        width: $side-width;
        height: 100%;
        border-left: 1px solid $background-base;
        display: flex;
        flex-direction: column;
        align-items: center;
        img {
            width: 60%;
            margin: 2rem 0;
            transform: rotate(0.5turn);
        }
    }
}
</style>
