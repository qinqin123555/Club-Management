<template>
  <div class="login-container">
    <div class="login-wrapper">
      <div class="login-logo">
        <h2>高校社团管理系统</h2>
        <p>高效便捷的社团管理平台</p>
      </div>
      <div class="login-form-box">
        <div class="title">欢迎登录</div>
        <el-form :model="loginForm" :rules="rules" ref="loginFormRef" size="large" class="login-form">
            <el-form-item prop="account">
              <el-input v-model="loginForm.account" placeholder="用户名/学号" :prefix-icon="User" />
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="密码"
                :prefix-icon="Lock"
                show-password
                @keyup.enter="handleLogin"
              />
            </el-form-item>
            <el-form-item prop="captcha">
              <div class="captcha-box">
                <el-input 
                  v-model="loginForm.captcha" 
                  placeholder="验证码" 
                  :prefix-icon="Key"
                  @keyup.enter="handleLogin"
                  class="captcha-input"
                />
                <canvas 
                  ref="captchaCanvas"
                  class="captcha-img" 
                  @click="generateCaptcha" 
                  width="120"
                  height="40"
                  title="点击刷新"
                ></canvas>
              </div>
            </el-form-item>
            <div class="form-options">
               <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
               <a class="register-link" @click="showRegisterDialog">点此申请注册社团 -></a>
            </div>
            <el-form-item>
              <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">
                登录
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    <el-dialog v-model="registerDialogVisible" title="社团注册" width="500px">
      <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef" label-width="80px">
        <div class="logo-upload-container">
          <el-upload
            class="avatar-uploader"
            action="/api/v1/public/upload/image"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
            name="file"
          >
            <img v-if="registerForm.logo" :src="registerForm.logo" class="avatar" />
            <div v-else class="upload-placeholder">
              <el-icon class="avatar-uploader-icon"><Plus /></el-icon>
              <div class="upload-text">上传logo</div>
            </div>
          </el-upload>
        </div>
        <el-form-item label="社团名称" prop="name">
          <el-input v-model="registerForm.name" />
        </el-form-item>
        <el-form-item label="社团分类" prop="category_id">
          <el-select v-model="registerForm.category_id" placeholder="请选择">
            <el-option v-for="item in categories" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="联系方式" prop="contact">
          <el-input v-model="registerForm.contact" />
        </el-form-item>
        <el-form-item label="社团简介" prop="intro">
          <el-input v-model="registerForm.intro" type="textarea" />
        </el-form-item>
        <el-divider>申请人验证</el-divider>
        <el-form-item label="账号" prop="account">
          <el-input v-model="registerForm.account" placeholder="请输入您的学号/工号" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="registerForm.password" type="password" placeholder="请输入登录密码" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="registerDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleRegister">提交</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { User, Lock, Key, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getCategories, registerClub } from '@/api/public'

const userStore = useUserStore()
const router = useRouter()
const loginFormRef = ref(null)
const loading = ref(false)
const captchaCanvas = ref(null)
const generatedCode = ref('')

const registerDialogVisible = ref(false)
const registerFormRef = ref(null)
const categories = ref([])
const registerForm = reactive({
  name: '',
  logo: '',
  intro: '',
  contact: '',
  category_id: '',
  account: '',
  password: ''
})
const registerRules = {
  name: [{ required: true, message: '请输入社团名称', trigger: 'blur' }],
  category_id: [{ required: true, message: '请选择社团分类', trigger: 'change' }],
  account: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const showRegisterDialog = async () => {
  registerDialogVisible.value = true
  try {
    const res = await getCategories()
    categories.value = res.list || []
  } catch (e) {
    console.error(e)
  }
}

const handleAvatarSuccess = (response) => {
  if (response.code === 0) {
    registerForm.logo = response.data.url
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}

const beforeAvatarUpload = (rawFile) => {
  const isImg = rawFile.type === 'image/jpeg' || rawFile.type === 'image/png'
  const isLt2M = rawFile.size / 1024 / 1024 < 2

  if (!isImg) {
    ElMessage.error('Avatar picture must be JPG/PNG format!')
  }
  if (!isLt2M) {
    ElMessage.error('Avatar picture size can not exceed 2MB!')
  }
  return isImg && isLt2M
}

const handleRegister = async () => {
  if (!registerFormRef.value) return
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await registerClub(registerForm)
        ElMessage.success('申请提交成功')
        registerDialogVisible.value = false
        // reset
        registerForm.name = ''
        registerForm.logo = ''
        registerForm.intro = ''
        registerForm.contact = ''
        registerForm.category_id = ''
        registerForm.account = ''
        registerForm.password = ''
      } catch (e) {
        // handled by request interceptor
      }
    }
  })
}

const loginForm = reactive({
  account: '',
  password: '',
  captcha: '',
  remember: false
})

const rules = {
  account: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  captcha: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

const generateCaptcha = () => {
  const canvas = captchaCanvas.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const width = canvas.width
  const height = canvas.height
  
  // Clear canvas
  ctx.clearRect(0, 0, width, height)
  
  // Draw background with subtle gradient that matches the UI theme
  const bgGradient = ctx.createLinearGradient(0, 0, width, height)
  bgGradient.addColorStop(0, '#f8fafc')
  bgGradient.addColorStop(1, '#f1f5f9')
  ctx.fillStyle = bgGradient
  ctx.fillRect(0, 0, width, height)
  
  // Draw subtle noise pattern instead of random dots
  const imageData = ctx.createImageData(width, height)
  const data = imageData.data
  for (let i = 0; i < data.length; i += 4) {
    if (Math.random() > 0.95) {
      const value = Math.floor(Math.random() * 30) + 200
      data[i] = value     // R
      data[i + 1] = value // G
      data[i + 2] = value // B
      data[i + 3] = 255   // A
    }
  }
  ctx.putImageData(imageData, 0, 0)
  
  // Draw elegant curved lines (interference)
  for(let i = 0; i < 2; i++) {
    ctx.beginPath()
    ctx.moveTo(Math.random() * width * 0.3, Math.random() * height)
    ctx.bezierCurveTo(
      Math.random() * width * 0.5 + width * 0.25, Math.random() * height * 0.3,
      Math.random() * width * 0.5 + width * 0.25, Math.random() * height * 0.7,
      Math.random() * width * 0.3 + width * 0.7, Math.random() * height
    )
    ctx.lineWidth = Math.random() * 1.5 + 0.5
    const lineColor = Math.random() > 0.5 ? '#cbd5e0' : '#e2e8f0'
    ctx.strokeStyle = lineColor
    ctx.stroke()
  }

  // Generate code
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for(let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  generatedCode.value = code

  // Define theme colors that match the login page gradient
  const textColors = ['#667eea', '#764ba2', '#4a5568', '#2d3748']

  // Draw code with enhanced styling
  ctx.textBaseline = 'middle'
  for(let i = 0; i < 4; i++) {
    const x = (width / 4) * i + 18
    const y = height / 2
    const deg = Math.random() * 20 * Math.PI / 180 // rotation
    const sign = Math.random() > 0.5 ? 1 : -1
    
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(deg * sign)
    
    // Random font size and style
    const fontSize = Math.random() * 4 + 22
    const fontWeight = Math.random() > 0.7 ? 'bold' : 'normal'
    ctx.font = `${fontWeight} ${fontSize}px 'Segoe UI', Arial, sans-serif`
    
    // Add subtle text shadow for better readability
    ctx.shadowColor = 'rgba(0, 0, 0, 0.1)'
    ctx.shadowBlur = 2
    ctx.shadowOffsetX = 1
    ctx.shadowOffsetY = 1
    
    // Random text color from theme
    const colorIndex = Math.floor(Math.random() * textColors.length)
    ctx.fillStyle = textColors[colorIndex]
    
    ctx.fillText(code[i], 0, 0)
    ctx.restore()
  }
}

onMounted(() => {
  generateCaptcha()
})

const handleLogin = async () => {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      // Verify captcha locally
      if (loginForm.captcha.toUpperCase() !== generatedCode.value) {
        ElMessage.error('验证码错误')
        generateCaptcha()
        loginForm.captcha = ''
        return
      }

      loading.value = true
      try {
        const success = await userStore.login({
          account: loginForm.account,
          password: loginForm.password
        })
        if (success) {
          ElMessage.success('登录成功')
          router.push('/')
        } else {
          generateCaptcha()
        }
      } catch (error) {
        generateCaptcha()
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  background-size: cover;
  background-position: center;
  font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.login-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 480px;
  padding: 20px;
}

.login-logo {
  text-align: center;
  color: white;
  margin-bottom: 40px;
}

.login-logo h2 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 12px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.login-logo p {
  font-size: 16px;
  opacity: 0.9;
  font-weight: 400;
}

.login-form-box {
  width: 100%;
  background: white;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
}

.title {
  font-size: 28px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 35px;
  color: #2d3748;
}

.login-form :deep(.el-form-item) {
  margin-bottom: 25px;
}

.login-form :deep(.el-input) {
  --el-input-bg-color: #f7fafc;
  border-radius: 12px;
  border: 2px solid #e2e8f0;
  transition: all 0.3s ease;
}

.login-form :deep(.el-input:hover) {
  border-color: #cbd5e0;
}

.login-form :deep(.el-input__inner) {
  height: 50px;
  border-radius: 10px;
  font-size: 16px;
  padding: 0 16px;
  background-color: #f7fafc;
}

.login-form :deep(.el-input.is-focus .el-input__inner) {
  border-color: #667eea;
  background-color: white;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.login-btn {
  width: 100%;
  height: 50px;
  border-radius: 12px;
  font-size: 18px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  transition: all 0.3s ease;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
}

.login-btn:active {
  transform: translateY(0);
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.form-options :deep(.el-checkbox__label) {
  font-size: 14px;
  color: #718096;
}

.register-link {
  color: #667eea;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.3s ease;
}

.register-link:hover {
  color: #5a67d8;
  text-decoration: underline;
}

.captcha-box {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.captcha-input {
  flex: 1;
}

.captcha-img {
  height: 50px;
  cursor: pointer;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.captcha-img:hover {
  border-color: #cbd5e0;
}

/* Register Dialog Styles */
/* Dialog container styling */
:deep(.el-dialog) {
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

:deep(.el-dialog__header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 25px 30px;
  margin: 0;
}

:deep(.el-dialog__title) {
  color: white;
  font-size: 24px;
  font-weight: 700;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

:deep(.el-dialog__headerbtn) {
  top: 25px;
  right: 25px;
}

:deep(.el-dialog__headerbtn .el-dialog__close) {
  color: white;
  font-size: 20px;
  transition: all 0.3s ease;
}

:deep(.el-dialog__headerbtn .el-dialog__close:hover) {
  color: rgba(255, 255, 255, 0.8);
  transform: scale(1.1);
}

:deep(.el-dialog__body) {
  padding: 30px;
}

.logo-upload-container {
  display: flex;
  justify-content: center;
  margin-bottom: 25px;
}

.avatar-uploader :deep(.el-upload) {
  border: 2px dashed #e2e8f0;
  border-radius: 16px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  background-color: #f7fafc;
}

.avatar-uploader :deep(.el-upload:hover) {
  border-color: #667eea;
  background-color: #f0f4ff;
  transform: translateY(-2px);
}

.upload-placeholder {
  width: 140px;
  height: 140px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #718096;
  background-color: #f7fafc;
}

.avatar-uploader-icon {
  font-size: 32px;
  margin-bottom: 10px;
  color: #a0aec0;
}

.upload-text {
  font-size: 14px;
  font-weight: 500;
}

.avatar {
  width: 140px;
  height: 140px;
  display: block;
  border-radius: 12px;
  object-fit: cover;
}

/* Form elements in dialog */
:deep(.el-form-item) {
  margin-bottom: 20px;
}

:deep(.el-form-item__label) {
  font-size: 14px;
  font-weight: 600;
  color: #2d3748;
}

:deep(.el-input) {
  --el-input-bg-color: #f7fafc;
  border-radius: 12px;
  border: 2px solid #e2e8f0;
  transition: all 0.3s ease;
}

:deep(.el-input:hover) {
  border-color: #cbd5e0;
}

:deep(.el-input__inner) {
  height: 45px;
  border-radius: 10px;
  font-size: 15px;
  padding: 0 16px;
  background-color: #f7fafc;
}

:deep(.el-input.is-focus .el-input__inner) {
  border-color: #667eea;
  background-color: white;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

:deep(.el-select) {
  --el-select-input-bg-color: #f7fafc;
  border-radius: 12px;
  border: 2px solid #e2e8f0;
  transition: all 0.3s ease;
}

:deep(.el-select:hover) {
  border-color: #cbd5e0;
}

:deep(.el-select .el-input__inner) {
  background-color: #f7fafc;
}

:deep(.el-select.is-focus .el-input__wrapper) {
  border-color: #667eea;
  background-color: white;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

:deep(.el-textarea) {
  --el-textarea-bg-color: #f7fafc;
  border-radius: 12px;
  border: 2px solid #e2e8f0;
  transition: all 0.3s ease;
}

:deep(.el-textarea:hover) {
  border-color: #cbd5e0;
}

:deep(.el-textarea__inner) {
  border-radius: 10px;
  background-color: #f7fafc;
  font-size: 15px;
  padding: 12px 16px;
}

:deep(.el-textarea.is-focus .el-textarea__inner) {
  border-color: #667eea;
  background-color: white;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

/* Dialog footer buttons */
:deep(.el-dialog__footer) {
  padding: 20px 30px 30px;
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  background-color: #fafbfc;
  border-top: 1px solid #f1f5f9;
}

:deep(.el-dialog__footer .el-button) {
  height: 45px;
  padding: 0 25px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.3s ease;
}

:deep(.el-dialog__footer .el-button--primary) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

:deep(.el-dialog__footer .el-button--primary:hover) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
}

:deep(.el-dialog__footer .el-button--default) {
  border: 2px solid #e2e8f0;
  background-color: white;
  color: #718096;
}

:deep(.el-dialog__footer .el-button--default:hover) {
  border-color: #cbd5e0;
  color: #4a5568;
  background-color: #f7fafc;
}

/* Divider styling */
:deep(.el-divider) {
  margin: 25px 0;
  border-color: #e2e8f0;
}

:deep(.el-divider__text) {
  color: #718096;
  font-size: 14px;
  font-weight: 600;
  background-color: white;
  padding: 0 20px;
}
</style>
