<script setup>
import { registerReq } from '@/apis/user/register';
import AreaCodeSelect from '@/components/global/AreaCodeSelect.vue';
import ErrorText from '@/components/global/ErrorText.vue';
import InfoText from '@/components/global/InfoText.vue';
import { passwordReg, phoneReg } from '@/constants/form.js';
import { useUserInfoStore } from '@/stores/useUserInfoStore';
import { ElMessage } from 'element-plus';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

// 激活的 tab 名称
const activeName = ref('phone');

// 表单数据
const formData = ref({
  phone: '',
  areaCode: '+86',
  password: '',
  confirmPassword: '',
  isChecked: false
});

const isPhoneValid = ref(true);
const isPasswordValid = ref(true);
const isConfirmPasswordValid = ref(true);

// 用户信息
const { setUser } = useUserInfoStore();

const router = useRouter();

// 确认按钮是否禁用
const isButtonDisabled = computed(() => {
  return (
    !formData.value.phone ||
    !formData.value.password ||
    !formData.value.confirmPassword ||
    !isPhoneValid.value ||
    !isPasswordValid.value ||
    !isConfirmPasswordValid.value ||
    !formData.value.isChecked
  );
});

const handlePhoneChange = () => {
  isPhoneValid.value = phoneReg.test(formData.value.phone);
};

const handlePasswordChange = () => {
  isPasswordValid.value = passwordReg.test(formData.value.password);
};

const handleConfirmPasswordChange = () => {
  isConfirmPasswordValid.value = formData.value.password === formData.value.confirmPassword;
};

// 处理表单提交
const handleFormSubmit = async () => {
  const res = await registerReq({
    phone: formData.value.phone,
    password: formData.value.password
  });

  if (res) {
    // 保存用户 token
    setUser(res);
    // 提示用户注册成功
    ElMessage.success('注册成功');
    // 跳转到个人信息完善页面
    router.push({ name: 'detail' });
  }
};
</script>

<template>
  <div class="form-container">
    <h3>欢迎使用金蝉子</h3>
    <el-tabs v-model="activeName">
      <el-tab-pane label="手机号" name="phone">
        <el-input
          v-model="formData.phone"
          maxlength="11"
          placeholder="请输入你的手机号"
          size="large"
          @change="handlePhoneChange"
          autocomplete
        >
          <template #prepend>
            <AreaCodeSelect v-model="formData.areaCode" />
          </template>
        </el-input>
        <ErrorText :visible="!isPhoneValid">手机号格式错误</ErrorText>
      </el-tab-pane>
    </el-tabs>
    <el-input
      v-model="formData.password"
      @change="handlePasswordChange"
      minlength="8"
      maxlength="16"
      placeholder="设置密码"
      size="large"
      show-password
    ></el-input>
    <InfoText v-if="isPasswordValid" :visible="true">密码长度8~16位，需同时包含数字和字母</InfoText>
    <ErrorText v-else :visible="true">密码格式错误</ErrorText>
    <el-input
      v-model="formData.confirmPassword"
      @change="handleConfirmPasswordChange"
      minlength="8"
      maxlength="16"
      placeholder="请确认你的密码"
      size="large"
      show-password
    ></el-input>
    <ErrorText :visible="!isConfirmPasswordValid">两次密码输入不一致</ErrorText>
    <button class="confirm" @click="handleFormSubmit" :disabled="isButtonDisabled">注册</button>
    <el-checkbox v-model="formData.isChecked">
      我已阅读并同意
      <router-link
        :to="{
          name: 'info',
          query: {
            activeName: 'service',
            from: 'register'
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
            from: 'register'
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
}
</style>
