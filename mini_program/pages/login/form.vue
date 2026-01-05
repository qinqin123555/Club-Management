<template>
  <view class="page">
    <view class="card">
      <view class="avatar">
        <image src="/static/guet_logo.png" class="avatarimg" mode="aspectFill" />
      </view>
      <view class="brand">快乐社团平台</view>
      <input class="ipt" placeholder="用户名" v-model="form.account" />
      <input class="ipt" placeholder="密码" password v-model="form.password" />
      <button class="primary" @tap="submit">登录</button>
      <view class="tip">还没有账号？<text class="action" @tap="goRegister">立即注册</text></view>
    </view>
  </view>
</template>

<script>
import { request, setToken } from '../../utils/request.js'
import { switchTo, go } from '../../utils/router.js'
export default {
  data() { return { form: { account: '', password: '' } } },
  methods: {
    async submit() {
      try {
        const data = await request({ url: '/public/login', method: 'POST', data: this.form })
        if (data && data.token) {
          setToken(data.token)
          uni.showToast({ title: '登录成功' })
          switchTo('clubsList')
        } else {
          uni.showToast({ title: '登录失败', icon: 'none' })
        }
      } catch(e) { uni.showToast({ title: e.msg || '登录失败', icon: 'none' }) }
    }
    ,
    goRegister() { go('register', {}, { replace: true }) }
  }
}
</script>

<style>
.page { min-height:100vh; display:flex; flex-direction:column; justify-content:center; background: linear-gradient(135deg, #f5f0ff 0%, #e6d9ff 100%); padding:0 32rpx; position: relative; overflow: hidden }

/* 装饰元素 */
.page::before {
  content: '';
  position: absolute;
  top: -100rpx;
  right: -100rpx;
  width: 400rpx;
  height: 400rpx;
  background: rgba(106, 13, 173, 0.1);
  border-radius: 50%;
  z-index: 0;
}

.page::after {
  content: '';
  position: absolute;
  bottom: -150rpx;
  left: -150rpx;
  width: 500rpx;
  height: 500rpx;
  background: rgba(138, 43, 226, 0.1);
  border-radius: 50%;
  z-index: 0;
}

.card {
  width: 100%;
  max-width: 480rpx;
  margin: 0 auto;
  background: white;
  border-radius: 28px;
  padding: 60rpx 40rpx;
  box-shadow: 0 12px 48px rgba(106, 13, 173, 0.2);
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
  border: 1px solid #f0e6fa;
}

.avatar {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #6a0dad 0%, #8a2be2 100%);
  padding: 8rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8px 24px rgba(106, 13, 173, 0.3);
  transition: all 0.3s ease;
}

.avatar:active {
  transform: scale(0.95);
}

.avatarimg {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: white;
}

.brand {
  margin: 24rpx 0 60rpx 0;
  color: #330066;
  font-weight: 800;
  font-size: 48rpx;
  text-align: center;
  line-height: 1.3;
}

.ipt {
  width: 100%;
  border: 2px solid #cbb2ff;
  border-radius: 20px;
  padding: 24rpx 32rpx;
  font-size: 32rpx;
  background: white;
  margin: 24rpx 0;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(106, 13, 173, 0.08);
}

.ipt:focus {
  border-color: #6a0dad;
  box-shadow: 0 0 0 6rpx rgba(106, 13, 173, 0.2);
  transform: translateY(-2rpx);
}

.primary {
  width: 100%;
  margin-top: 50rpx;
  background: linear-gradient(135deg, #6a0dad 0%, #8a2be2 100%);
  color: white;
  border: none;
  border-radius: 24px;
  padding: 28rpx;
  font-weight: 700;
  font-size: 36rpx;
  box-shadow: 0 8px 32px rgba(106, 13, 173, 0.35);
  transition: all 0.3s ease;
}

.primary:active {
  transform: scale(0.96);
  box-shadow: 0 4px 16px rgba(106, 13, 173, 0.25);
}

.tip {
  margin-top: 40rpx;
  color: #6a5acd;
  font-size: 28rpx;
  text-align: center;
  line-height: 1.5;
}

.action {
  color: #6a0dad;
  font-weight: 700;
  text-decoration: underline;
  text-decoration-thickness: 2rpx;
  text-underline-offset: 6rpx;
}
</style>
