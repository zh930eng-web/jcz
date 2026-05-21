<script setup>
import BackShadow from '@/components/auth/BackShadow.vue';
import BgPeopleTalk from '@/components/icons/BgPeopleTalk.vue';
</script>

<template>
  <main>
    <div class="main">
      <div class="form-layout">
        <RouterView />
      </div>
      <BgPeopleTalk />
    </div>
    <BackShadow />
  </main>
</template>

<style lang="scss" scoped>
main {
  position: relative;
  height: 100%;
  overflow: scroll;

  .main {
    height: 85%;
    display: flex;
    justify-content: space-evenly;
    align-items: center;

    // 主要布局
    .form-layout {
      width: 30rem;
    }
  }
}
</style>
