<script setup>
import { updateInfoReq } from "@/apis/user/updateInfo";
import { DEFAULT_HEARING_LEVEL, emailReg, phoneReg } from "@/constants/form";
import { Plus, UserFilled } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { ref } from "vue";

const formData = ref({
    nickname: "",
    name: "",
    email: "",
    phone: "",
    birthday: "",
    gender: "男",
    hearing_level: "",
    hearing_device: false,
    avatar: "",
});

const rules = ref({
    email: [
        {
            validator: validateEmail,
            trigger: "blur",
        },
    ],
    phone: [
        {
            validator: validatePhone,
            trigger: "blur",
        },
    ],
});

function validateEmail(rule, value, callback) {
    if (!emailReg.test(value)) {
        callback(new Error("请输入正确的邮箱地址"));
    }
    callback();
}

function validatePhone(rule, value, callback) {
    if (!phoneReg.test(value)) {
        callback(new Error("请输入正确的手机号"));
    }
}

async function handleFormSubmit() {
    try {
        await updateInfoReq({
            ...formData.value,
            hearing_level: formData.value.hearing_level ? formData.value.hearing_level : DEFAULT_HEARING_LEVEL,
        });

        ElMessage.success("修改成功 🎉");
    } catch (e) {
        console.error("修改失败", e);
        ElMessage.error("修改失败, 请稍后重试 🫣 ");
    }
}
</script>

<template>
    <div class="form-container">
        <div class="avatar-container">
            <el-avatar alt="用户头像" :size="60" :icon="UserFilled"></el-avatar>
        </div>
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
            <el-form-item label="姓名" size="large"> <el-input v-model="formData.name"></el-input></el-form-item>
            <el-form-item label="邮箱" size="large" prop="email">
                <el-input v-model="formData.email"></el-input
            ></el-form-item>
            <el-form-item label="手机号" size="large" prop="phone">
                <el-input v-model="formData.phone"></el-input
            ></el-form-item>
            <el-form-item label="头像" size="large">
                <el-upload
                    class="upload-image"
                    action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
                    :limit="1"
                    drag
                >
                    <el-icon class="avatar-uploader-icon"><Plus /></el-icon>
                </el-upload>
            </el-form-item>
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
        <button class="confirm" @click="handleFormSubmit">保存修改</button>
    </div>
</template>

<style lang="scss" scoped>
@use "@/styles/form.scss" as *;

.form-container {
    padding: 1rem 5rem;
    min-height: 30rem;

    .avatar-container {
        display: flex;
        justify-content: center;
        width: 100%;
        margin-bottom: 1rem;
    }

    :deep(.el-icon.avatar-uploader-icon) {
        font-size: 24px;
        color: $text-highlight-base;
        width: 120px;
        height: 10px;
        text-align: center;
        vertical-align: middle;
    }

    .upload-image {
        flex: 1;

        :deep(.el-upload-dragger) {
            width: 100%;
            padding: 0.3rem 0;
        }
    }
}
</style>
