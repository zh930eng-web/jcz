<script setup>
import RowDivider from '@/components/global/RowDivider.vue';
import IconLogo from '@/components/icons/IconLogo.vue';
</script>

<template>
  <header>
    <IconLogo />
  </header>
  <RowDivider />
  <RouterView />
</template>

<style lang="scss" scoped>
header {
  height: 4rem;
  display: flex;
  align-items: center;
}
</style>
