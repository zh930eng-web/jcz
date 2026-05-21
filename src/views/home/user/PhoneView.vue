<script setup>
import AreaCodeSelect from "@/components/global/AreaCodeSelect.vue";
import ErrorText from "@/components/global/ErrorText.vue";
import InfoText from "@/components/global/InfoText.vue";
import { phoneReg } from "@/constants/form.js";
import { computed, ref } from "vue";

// 表单信息
const formData = ref({
    oldPhone: "",
    newPhone: "",
    oldAreaCode: "+86",
    newAreaCode: "+86",
});

const isOldPhoneValid = ref(true);
const isNewPhoneValid = ref(true);

const isButtonDisabled = computed(() => {
    return !formData.value.oldPhone || !formData.value.newPhone || !isOldPhoneValid.value || !isNewPhoneValid.value;
});

const handleOldPhoneChange = () => {
    isOldPhoneValid.value = phoneReg.test(formData.value.oldPhone);
};

const handleNewPhoneChange = () => {
    isNewPhoneValid.value = phoneReg.test(formData.value.newPhone);
};

const handleFormSubmit = async() => {};
</script>

<template>
    <div class="form-container">
        <h3>改绑手机</h3>
        <div>
            <InfoText :visible="true" size="default">请输入以下信息以验证身份，按步骤重新绑定手机</InfoText>
            <el-input
                v-model="formData.oldPhone"
                placeholder="请输入你的手机号"
                size="large"
                class="phone-input"
                @change="handleOldPhoneChange"
            >
                <template #prepend>
                    <AreaCodeSelect v-model="formData.oldAreaCode" />
                </template>
            </el-input>
            <ErrorText :visible="!isOldPhoneValid">手机号格式错误</ErrorText>
            <el-input
                v-model="formData.newPhone"
                placeholder="新绑定手机号"
                size="large"
                @change="handleNewPhoneChange"
            >
                <template #prepend>
                    <AreaCodeSelect v-model="formData.newAreaCode" />
                </template>
            </el-input>
            <ErrorText :visible="!isNewPhoneValid">手机号格式错误</ErrorText>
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
