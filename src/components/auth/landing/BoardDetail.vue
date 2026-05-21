<script setup>
const props = defineProps(["icon", "title", "content"]);
</script>

<template>
    <div class="detail-container">
        <div>
            <img :src="props.icon" />
            <h3>{{ props.title }}</h3>
        </div>
        <p>{{ props.content }}</p>
    </div>
</template>

<style lang="scss" scoped>
.detail-container {
    width: 20rem;
    & > div {
        display: flex;
        gap: 1rem;
        color: $text-highlight-base;

        h3 {
            margin: 0;
        }
    }

    p {
        font-size: smaller;
    }
}
</style>
