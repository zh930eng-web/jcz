<script setup>
import BackShadow from '@/components/auth/BackShadow.vue';
import BoardDetail from '@/components/auth/landing/BoardDetail.vue';
import BgPeopleTalk from '@/components/icons/BgPeopleTalk.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const handleClick = () => {
  router.push({ name: 'login' });
};
</script>

<template>
  <main>
    <div class="main">
      <div class="board-layout">
        <header class="board-header">
          <h1>金蝉子唇语辅助训练系统</h1>
          <h3>唇语之间 沟通无界</h3>
        </header>
        <div class="board-details">
          <BoardDetail
            icon="/icon_instagram.svg"
            title="由简入易 循序渐进"
            content="依据科学的唇语学习规律，以音素、字、词语、句子为主要学习板块，打造一套更适合听障人士的学习软件。"
          ></BoardDetail>
          <BoardDetail
            icon="/icon_pc_check.svg"
            title="唇部识别 技术领先"
            content="基于团队自研的唇语识别技术，识别准确率全球第一，打通技术转化“最后一公里“，用前沿技术赋能产品实践。"
          ></BoardDetail>
          <BoardDetail
            icon="/icon_light_bulb_on.svg"
            title="智能纠错 反复练习"
            content="基于训练视频的唇语识别和智能纠错，提供针对性及反复训练可能，历史训练数据存储，记录发声的每一个足迹。"
          ></BoardDetail>
        </div>
        <button class="try" @click="handleClick">立即体验</button>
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
    .board-layout {
      width: 30rem;
      // 标题布局
      .board-header {
        text-align: center;

        h3 {
          margin-top: -0.8rem;
        }
      }

      // 详情布局
      .board-details {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
      }

      .try {
        margin: auto;
        margin-top: 3rem;
      }
    }
  }
}
</style>
