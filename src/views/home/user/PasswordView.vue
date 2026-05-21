<script setup>
import { verifyReq } from "@/apis/user/verify";
import AreaCodeSelect from "@/components/global/AreaCodeSelect.vue";
import ErrorText from "@/components/global/ErrorText.vue";
import InfoText from "@/components/global/InfoText.vue";
import { passwordReg, phoneReg } from "@/constants/form.js";
import { computed, ref } from "vue";

// 表单信息
const formData = ref({
    phone: "",
    areaCode: "+86",
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
});

// 当前显示哪个表单
const activeForm = ref("validate");

const isPhoneValid = ref(true);
const isPasswordValid = ref(true);
const isConfirmPasswordValid = ref(true);

const isButtonDisabled = computed(() => {
    if (activeForm.value === "validate") {
        return !formData.value.phone || !isPhoneValid.value;
    } else {
        return (
            !formData.value.password ||
            !formData.value.confirmPassword ||
            !isPasswordValid.value ||
            !isConfirmPasswordValid.value
        );
    }
});

const handlePasswordChange = () => {
    isPasswordValid.value = passwordReg.test(formData.value.password);
};

const handleConfirmPasswordChange = () => {
    isConfirmPasswordValid.value = formData.value.password === formData.value.confirmPassword;
};

const handlePhoneChange = () => {
    isPhoneValid.value = phoneReg.test(formData.value.phone);
};

const handleFormSubmit = async() => {
    if (activeForm.value === "validate") {
        const res = await verifyReq({
            phone: formData.value.phone,
            name: formData.value.name,
            email: formData.value.email,
        });
        console.log(res);
    } else {
        console.log("1");
    }
};
</script>

<template>
    <div class="form-container">
        <h3>修改密码</h3>
        <div v-if="activeForm === 'validate'">
            <InfoText :visible="true" size="default">请输入以下信息以验证身份，按步骤重新设置密码</InfoText>
            <el-input
                v-model="formData.phone"
                placeholder="请输入你的手机号"
                size="large"
                class="phone-input"
                @change="handlePhoneChange"
            >
                <template #prepend>
                    <AreaCodeSelect v-model="formData.areaCode" />
                </template>
            </el-input>
            <ErrorText :visible="!isPhoneValid">手机号格式错误</ErrorText>
            <el-input v-model="formData.name" placeholder="姓名" size="large"></el-input>
            <el-input v-model="formData.email" placeholder="邮箱" size="large"></el-input>
            <ErrorText :visible="false">个人信息有误，请再次核实</ErrorText>
        </div>
        <div v-else>
            <el-input
                v-model="formData.password"
                minlength="8"
                maxlength="16"
                placeholder="输入新密码"
                size="large"
                show-password
                @change="handlePasswordChange"
            ></el-input>
            <InfoText v-if="isPasswordValid" :visible="true">密码长度8~16位，需同时包含数字和字母</InfoText>
            <ErrorText v-else :visible="true">密码格式错误</ErrorText>
            <el-input
                v-model="formData.confirmPassword"
                minlength="8"
                maxlength="16"
                placeholder="请确认你的密码"
                size="large"
                show-password
                @change="handleConfirmPasswordChange"
            ></el-input>
            <ErrorText :visible="!isConfirmPasswordValid">两次密码输入不一致</ErrorText>
        </div>
        <button class="confirm" :disabled="isButtonDisabled" @click="handleFormSubmit">确认</button>
    </div>
</template>

<style lang="scss" scoped>
@use "@/styles/form.scss" as *;

.form-container {
    padding: 1rem 5rem;
    min-height: 20rem;
    width: clamp(25rem, 35%, 40rem);

    :deep(.confirm + a) {
        font-size: smaller;
    }

    .phone-input {
        margin-top: 2rem;
    }
}
</style>
