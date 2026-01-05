<template>
  <view class="page">
    <view class="hero">
      <image :src="avatarUrl || defaultAvatar" class="avatar" mode="aspectFill" />
      <text class="uname">{{ profile.name || profile.account || '未登录' }}</text>
      <view class="stats">
        <view class="stat">
          <text class="num">{{ profile.club_count||0 }}</text>
          <text class="label">社团</text>
        </view>
        <view class="stat">
          <text class="num">{{ profile.activity_count||0 }}</text>
          <text class="label">活动</text>
        </view>
      </view>
    </view>
    <view class="panel">
      <view class="ptitle">基本信息</view>
      <view class="item">
        <text class="key">姓名</text><text class="val">{{ profile.name || '未设置' }}</text>
      </view>
      <view class="item">
        <text class="key">邮箱</text><text class="val">{{ profile.email || '未设置' }}</text>
      </view>
      <view class="item">
        <text class="key">手机号</text><text class="val">{{ profile.phone || '未设置' }}</text>
      </view>
      <view class="item">
        <text class="key">性别</text><text class="val">{{ genderText(profile.gender) }}</text>
      </view>
      <view class="item">
        <text class="key">学院</text><text class="val">{{ profile.college || '未设置' }}</text>
      </view>
    </view>
    <view class="btnrow">
      <button class="edit" @tap="editProfile">修改个人信息</button>
      <button class="logout" @tap="logout">退出登录</button>
    </view>
  </view>
</template>

<script>
import { request, clearToken } from '../../utils/request.js'
import { go, relaunchTo } from '../../utils/router.js'
export default {
  data() { return { profile: {}, navLock: false, avatarUrl: '', defaultAvatar: 'https://static-aliyun.oss-cn-hangzhou.aliyuncs.com/placeholder/avatar.png' } },
  onShow() { this.fetch(); this.loadAvatar() },
  methods: {
    async fetch() {
      try { this.profile = await request({ url: '/student/me', method: 'GET' }) || {} } catch(e) { this.profile = {} }
    },
    loadAvatar() {
      const local = uni.getStorageSync('AVATAR') || ''
      const fromProfile = this.profile && this.profile.avatar ? this.profile.avatar : ''
      const relOrAbs = fromProfile || local
      if (!relOrAbs) { this.avatarUrl = '' ; return }
      this.avatarUrl = this.fullAvatar(relOrAbs)
    },
    fullAvatar(relOrAbs) {
      if (!relOrAbs) return ''
      if (/^https?:\/\//.test(relOrAbs)) return relOrAbs
      const apiBase = uni.getStorageSync('BASE_URL') || 'http://8.138.158.24:9000/api/v1'
      const origin = apiBase.replace(/\/api\/v1$/, '')
      return origin + relOrAbs
    },
    genderText(g) { if(!g) return '未设置'; if (g==='male' || g==='M' || g==='男') return '男'; if (g==='female' || g==='F' || g==='女') return '女'; return '保密' },
    editProfile() { if (this.navLock) return; this.navLock = true; go('mineEdit') ; setTimeout(()=>{ this.navLock=false }, 320) },
    logout() {
      uni.showModal({
        title: '提示',
        content: '确认退出登录？',
        confirmText: '退出',
        confirmColor: '#e34a4a',
        success: (res) => {
          if (res.confirm) {
            clearToken()
            uni.showToast({ title: '已退出' })
            relaunchTo('login')
          }
        }
      })
    }
  }
}
</script>

<style>
.page { padding:0 12px 20px 12px; background:#f0e6fa; min-height:100vh }
.header { height: 88rpx; background: #8a2be2; display:flex; align-items:center; padding:0 12px; border-bottom-left-radius:16px; border-bottom-right-radius:16px; box-shadow:0 4px 16px rgba(138, 43, 226, 0.2) }
.htitle { color:#fff; font-weight:700; font-size:32rpx }
.hero { margin-top:16px; background:linear-gradient(135deg,#8a2be2 0%, #9370db 100%); border-radius:20px; padding:24px; display:flex; flex-direction:column; align-items:center; color:#fff; box-shadow:0 8px 24px rgba(138, 43, 226, 0.2) }
.avatar { width:80px; height:80px; border-radius:50%; border:3px solid #fff; background:transparent; box-shadow:0 4px 12px rgba(0,0,0,0.2) }
.uname { margin-top:12px; font-size:20px; font-weight:600; text-shadow:0 2px 4px rgba(0,0,0,0.1) }
.stats { margin-top:16px; width:100%; display:flex; justify-content:space-around; background:rgba(255,255,255,0.15); border-radius:16px; padding:12px 0 }
.stat { display:flex; flex-direction:column; align-items:center }
.num { font-size:20px; font-weight:700 }
.label { font-size:13px; opacity:0.95 }
.panel { margin-top:16px; background:#fff; border-radius:16px; padding:16px; box-shadow:0 6px 20px rgba(138, 43, 226, 0.1) }
.ptitle { font-weight:700; margin-bottom:10px; color:#2c004e; font-size:16px }
.item { display:flex; justify-content:space-between; align-items:center; padding:12px 8px; border-top:1px solid #e6e6fa }
.item:first-of-type { border-top:none }
.key { color:#7b68ee; font-size:14px }
.val { color:#2c004e; font-weight:600; font-size:14px }
.btnrow { display:flex; gap:12px; margin-top:20px; width:100%; margin-left:0; margin-right:0 }
.edit { flex:1; background:linear-gradient(135deg,#8a2be2 0%, #9370db 100%); color:#fff; border-radius:28px; font-weight:600; font-size:15px; padding:14px 0; box-shadow:0 6px 16px rgba(138, 43, 226, 0.2); transition: all 0.3s ease }
.edit:active { transform:scale(0.98) }
.logout { flex:1; background:linear-gradient(135deg,#ba55d3 0%, #da70d6 100%); color:#fff; border-radius:28px; font-weight:600; font-size:15px; padding:14px 0; box-shadow:0 6px 16px rgba(186, 85, 211, 0.2); transition: all 0.3s ease }
.logout:active { transform:scale(0.98) }
</style>
