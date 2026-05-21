<script setup>
import { loginReq } from '@/apis/user/login';
import AreaCodeSelect from '@/components/global/AreaCodeSelect.vue';
import ErrorText from '@/components/global/ErrorText.vue';
import { phoneReg } from '@/constants/form.js';
import { useUserInfoStore } from '@/stores/useUserInfoStore';
import { ElMessage } from 'element-plus';
import { computed, nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';

const activeName = ref('phone');
const isPhoneValid = ref(true);

const formData = ref({
  phone: '',
  name: '',
  password: '',
  areaCode: '+86',
  isChecked: false
});

// 用户信息
const userStore = useUserInfoStore();

const router = useRouter();

const handlePhoneChange = () => {
  isPhoneValid.value = phoneReg.test(formData.value.phone);
};

const isButtonDisabled = computed(() => {
  if (activeName.value === 'phone') {
    return (
      !formData.value.phone ||
      !isPhoneValid.value ||
      !formData.value.password ||
      !formData.value.isChecked
    );
  } else {
    return !formData.value.name || !formData.value.password || !formData.value.isChecked;
  }
});

const handleFormSubmit = async () => {
  // 发送登录请求
  let res;
  if (activeName.value === 'phone') {
    res = await loginReq({
      account: formData.value.phone,
      password: formData.value.password
    });
  } else {
    res = await loginReq({
      account: formData.value.name,
      password: formData.value.password
    });
  }

  if (res) {
    // 保存用户 token
    userStore.setUser(res);
    await nextTick();
    // 提示用户登录成功
    ElMessage.success('登录成功');
    // 跳转到音素学习页面
    router.replace({ name: 'phoneme' });
  }
};

const handleSwitch = (tab, e) => {
  // 或许要做一些事情
  console.log(tab, e);
};
</script>

<template>
  <div class="form-container">
    <h3>欢迎使用金蝉子</h3>
    <el-tabs v-model="activeName" @tab-click="handleSwitch">
      <el-tab-pane label="手机号" name="phone">
        <el-input
          v-model="formData.phone"
          placeholder="请输入你的手机号"
          size="large"
          @blur="handlePhoneChange"
        >
          <template #prepend>
            <AreaCodeSelect v-model="formData.areaCode" />
          </template>
        </el-input>
        <ErrorText :visible="!isPhoneValid">手机号格式错误</ErrorText>
      </el-tab-pane>
      <el-tab-pane label="昵称" name="name">
        <el-input v-model="formData.name" placeholder="请输入你的昵称" size="large"></el-input>
      </el-tab-pane>
    </el-tabs>
    <el-input
      v-model="formData.password"
      placeholder="请输入你的密码"
      size="large"
      show-password
    ></el-input>
    <button class="confirm" @click="handleFormSubmit" :disabled="isButtonDisabled">登录</button>
    <p class="hint-container">
      <span>
        没有账号？
        <router-link to="register">去注册</router-link>
      </span>
      <router-link to="retrieve">找回密码</router-link>
    </p>
    <el-checkbox v-model="formData.isChecked">
      我已阅读并同意
      <router-link
        :to="{
          name: 'info',
          query: {
            activeName: 'service',
            from: 'login'
          }
        }"
        >服务协议</router-link
      >
      和
      <router-link
        :to="{
          name: 'info',
          query: {
            activeName: 'privacy',
            from: 'login'
          }
        }"
        >隐私政策</router-link
      >
    </el-checkbox>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/form.scss' as *;

.form-container {
  padding: 1rem 2rem;

  .hint-container {
    display: flex;
    justify-content: space-between;
    color: $text-gray-base;
    font-size: smaller;
  }
}
</style>
