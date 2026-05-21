<script setup>
import { updateInfoReq } from '@/apis/user/updateInfo';
import { DEFAULT_HEARING_LEVEL, emailReg } from '@/constants/form';
import { ElMessage } from 'element-plus';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const formData = ref({
  nickname: '',
  name: '',
  email: '',
  birthday: '',
  gender: '男',
  hearing_level: '',
  hearing_device: false
});

const rules = ref({
  email: [
    {
      validator: validateEmail,
      trigger: 'blur'
    }
  ]
});

const router = useRouter();

function validateEmail(rule, value, callback) {
  if (!emailReg.test(value)) {
    callback(new Error('请输入正确的邮箱地址'));
  }
  callback();
}

async function handleFormSubmit() {
  await updateInfoReq({
    ...formData.value,
    hearing_level: formData.value.hearing_level
      ? formData.value.hearing_level
      : DEFAULT_HEARING_LEVEL
  });

  ElMessage.success('欢迎来到金蝉子🎉');

  router.replace({ name: 'phoneme' });
}
</script>

<template>
  <div class="form-container">
    <h3>让我们更了解你吧！</h3>
    <el-form :model="formData" :rules="rules" label-position="left" class="detail-form" status-icon>
      <el-form-item label="性别">
        <el-radio-group v-model="formData.gender">
          <el-radio value="男">男</el-radio>
          <el-radio value="女">女</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="昵称" size="large">
        <el-input v-model="formData.nickname"></el-input>
      </el-form-item>
      <el-form-item label="姓名" size="large">
        <el-input v-model="formData.name"></el-input
      ></el-form-item>
      <el-form-item label="邮箱" size="large" prop="email">
        <el-input v-model="formData.email"></el-input
      ></el-form-item>
      <el-form-item label="出生日期" size="large">
        <el-date-picker
          v-model="formData.birthday"
          type="date"
          :default-value="new Date(2000, 2, 1)"
          value-format="YYYY-MM-DD"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="听力等级" size="large">
        <el-select v-model="formData.hearing_level">
          <el-option label="一级" :value="1"></el-option>
          <el-option label="二级" :value="2"></el-option>
          <el-option label="三级" :value="3"></el-option>
          <el-option label="四级" :value="4"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="是否有听力补偿设备">
        <el-radio-group v-model="formData.hearing_device">
          <el-radio :value="true">是</el-radio>
          <el-radio :value="false">否</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <button class="confirm" @click="handleFormSubmit">提交</button>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/form.scss' as *;

.form-container {
  padding: 1rem 5rem;

  &:first-child {
    text-align: center;
  }
}
</style>
