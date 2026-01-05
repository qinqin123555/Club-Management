<template>
  <view class="page">
    <view class="strip">
      <text class="strip-title">{{ club.name || '未命名社团' }}</text>
    </view>
    <view class="banner">
      <image :src="club.logo" class="cover" mode="aspectFill" />
      <view class="overlay">
        <text class="btitle">{{ club.name || '未命名社团' }}</text>
        <view class="chips">
          <text class="chip">{{ club.category || '未知类别' }}</text>
          <text class="chip">{{ club.college || '未知学院' }}</text>
        </view>
      </view>
    </view>
    <view class="stats">
      <view class="stat">
        <text class="num">{{ counts.members }}</text>
        <text class="lab">成员</text>
      </view>
      <view class="stat">
        <text class="num">{{ counts.activities }}</text>
        <text class="lab">活动</text>
      </view>
      <view class="stat">
        <text class="num">{{ counts.history }}</text>
        <text class="lab">历史成员</text>
      </view>
    </view>
    <view class="card">
      <view class="ctitle">社团简介</view>
      <view class="ccontent">{{ club.intro || '暂无简介' }}</view>
    </view>
    <view class="card">
      <view class="ctitle">基本信息</view>
      <view class="row"><text class="key">社长</text><text class="val">{{ leaderName }}</text></view>
      <view class="row"><text class="key">联系电话</text><text class="val">{{ leaderPhoneText }}</text></view>
      <view class="row"><text class="key">创建时间</text><text class="val">{{ createdAtText }}</text></view>
    </view>
    <view class="bottom">
      <button class="join" :disabled="statusLoading || joinDisabled" @tap="apply">{{ statusLoading ? '加载中...' : joinButtonText }}</button>
    </view>
  </view>
  </template>
  
  <script>
  import { request, getToken } from '../../utils/request.js'
  export default {
    data() { return { id: 0, club: {}, leaders: [], activities: [], membershipStatus: '', statusLoading: false } },
    computed: {
      counts() {
        const members = this.club.member_count || this.club.members_count || 0
        const acts = Array.isArray(this.activities) ? this.activities.length : (this.club.activity_count || 0)
        const history = this.club.history_member_count || 0
        return { members, activities: acts, history }
      },
      joinDisabled() {
        return this.mergedStatus === 'pending' || this.mergedStatus === 'approved'
      },
      joinButtonText() {
        if (this.mergedStatus === 'pending') return '申请中'
        if (this.mergedStatus === 'approved') return '已加入'
        return '加入社团'
      },
      mergedStatus() {
        return this.membershipStatus || ''
      },
      leaderName() {
        const l1 = (this.leaders || []).find(x => (x.role || '').toLowerCase().includes('leader'))
        if (l1 && l1.user) return l1.user.name || ''
        if (this.leaders && this.leaders[0] && this.leaders[0].user) return this.leaders[0].user.name || ''
        return this.club.leader_name || '未知'
      },
      leaderPhoneText() {
        const l1 = (this.leaders || []).find(x => (x.role || '').toLowerCase().includes('leader'))
        if (l1 && l1.user) return l1.user.phone || '未知'
        if (this.leaders && this.leaders[0] && this.leaders[0].user) return this.leaders[0].user.phone || '未知'
        return this.club.leader_phone || '未知'
      },
      createdAtText() {
        const v = this.club.created_at || this.club.create_time || this.club.createdAt || ''
        if (!v) return '未知'
        try {
          const d = new Date(v)
          const y = d.getFullYear()
          const m = d.getMonth() + 1
          const day = d.getDate()
          return `${y}年${m}月${day}日`
        } catch(e) { return '未知' }
      }
    },
    onLoad(opts) { this.id = Number(opts.id||0); this.fetch(); this.fetchMembershipStatus() },
    methods: {
      goBack() { uni.navigateBack({ delta: 1 }) },
      async fetch() {
        if (!this.id) return
        const data = await request({ url: `/public/clubs/${this.id}`, method: 'GET' })
        this.club = {
          id: data.id,
          name: data.name,
          logo: data.logo,
          intro: data.intro,
          category: data.category,
          college: data.college || '',
          leader_name: data.leader_name || data.leaderName || '',
          leader_phone: data.leader_phone || data.leaderPhone || '',
          created_at: data.created_at || data.createdAt || '',
          member_count: data.member_count || data.members_count || 0,
          history_member_count: data.history_member_count || 0
        }
        this.leaders = data.leaders || []
        this.activities = data.activities || []
      },
      async fetchMembershipStatus() {
        if (!this.id) return
        const token = getToken()
        if (!token) { this.membershipStatus = ''; this.statusLoading = false; await this.$nextTick(); return }
        this.statusLoading = true
        try {
          const data = await request({ url: '/student/memberships/my', method: 'GET', data: { page: 1, pageSize: 200 } })
          const list = data.list || []
          const found = list.find(it => Number(it.club_id || (it.club && it.club.id)) === this.id)
          const st = found ? (found.status || '') : ''
          this.membershipStatus = st === 'approved' ? 'approved' : (st === 'pending' ? 'pending' : '')
        } catch(e) { this.membershipStatus = '' }
        this.statusLoading = false
        await this.$nextTick()
      },
      async apply() {
        if (!this.id) return
        if (this.joinDisabled) return
        try {
          await request({ url: `/student/clubs/${this.id}/apply`, method: 'POST' })
          uni.showToast({ title: '已申请' })
          this.membershipStatus = 'pending'
          await this.$nextTick()
        } catch(e) { uni.showToast({ title: e.msg || '申请失败', icon: 'none' }) }
      }
    }
  }
  </script>
  
  <style>
  .page { 
    padding: 32rpx;
    background: linear-gradient(135deg, #f5f0ff 0%, #e6d9ff 100%);
    min-height: 100vh;
    position: relative;
    overflow: hidden;
  }

  /* 装饰元素 */
  .page::before {
    content: '';
    position: absolute;
    top: -100rpx;
    right: -100rpx;
    width: 400rpx;
    height: 400rpx;
    background: rgba(106, 13, 173, 0.08);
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
    background: rgba(138, 43, 226, 0.08);
    border-radius: 50%;
    z-index: 0;
  }

  .strip {
    height: 44rpx;
    background: linear-gradient(135deg, #6a0dad 0%, #8a2be2 100%);
    border-radius: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    margin-top: 16rpx;
    box-shadow: 0 6px 24px rgba(106, 13, 173, 0.25);
    position: relative;
    z-index: 1;
  }

  .strip-title {
    font-size: 18px;
    font-weight: 700;
  }

  .banner {
    position: relative;
    margin-top: 24rpx;
    border-radius: 24px;
    overflow: hidden;
    box-shadow: 0 12px 48px rgba(106, 13, 173, 0.2);
    position: relative;
    z-index: 1;
  }

  .cover {
    width: 100%;
    height: 300rpx;
    background: linear-gradient(135deg, #f0e6fa 0%, #e6d9ff 100%);
    border-radius: 24px;
  }

  .overlay {
    position: absolute;
    left: 32rpx;
    bottom: 32rpx;
    right: 32rpx;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 24rpx 32rpx;
    border-radius: 20px;
    background: linear-gradient(180deg, rgba(0, 0, 0, 0.00), rgba(0, 0, 0, 0.7));
    backdrop-filter: blur(8px);
  }

  .btitle {
    color: #fff;
    font-size: 48rpx;
    font-weight: 800;
    text-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  }

  .chips {
    margin-top: 20rpx;
    display: flex;
    gap: 16rpx;
  }

  .chip {
    padding: 12rpx 28rpx;
    border-radius: 32px;
    background: rgba(106, 13, 173, 0.95);
    color: #fff;
    font-size: 28rpx;
    font-weight: 600;
    box-shadow: 0 4px 16px rgba(106, 13, 173, 0.4);
  }

  .stats {
    margin-top: 32rpx;
    background: white;
    border-radius: 24px;
    display: flex;
    overflow: hidden;
    box-shadow: 0 12px 48px rgba(106, 13, 173, 0.18);
    border: 1px solid #f0e6fa;
    position: relative;
    z-index: 1;
  }

  .stat {
    flex: 1;
    padding: 32rpx 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    transition: all 0.3s ease;
  }

  .stat:hover {
    background: #f5f0ff;
  }

  .stat:active {
    transform: scale(0.98);
  }

  .stat + .stat {
    border-left: 1px solid #e6d9ff;
  }

  .num {
    font-size: 52rpx;
    font-weight: 800;
    color: #6a0dad;
    line-height: 60rpx;
  }

  .lab {
    font-size: 28rpx;
    color: #9370db;
    margin-top: 12rpx;
    font-weight: 600;
  }

  .card {
    margin-top: 32rpx;
    background: white;
    border-radius: 24px;
    padding: 32rpx;
    box-shadow: 0 12px 48px rgba(106, 13, 173, 0.18);
    border: 1px solid #f0e6fa;
    position: relative;
    z-index: 1;
  }

  .ctitle {
    font-weight: 800;
    color: #330066;
    margin-bottom: 20rpx;
    font-size: 40rpx;
  }

  .ccontent {
    color: #6a5acd;
    line-height: 44rpx;
    font-size: 32rpx;
  }

  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 0;
    border-top: 2px solid #e6d9ff;
  }

  .row:first-of-type {
    border-top: none;
  }

  .key {
    color: #6a5acd;
    font-size: 32rpx;
    font-weight: 600;
  }

  .val {
    color: #330066;
    font-weight: 700;
    font-size: 32rpx;
  }

  .bottom {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 32rpx 32rpx calc(env(safe-area-inset-bottom) + 32rpx);
    background: transparent;
  }

  .join {
    width: 100%;
    background: linear-gradient(135deg, #6a0dad 0%, #8a2be2 100%);
    color: #fff;
    border-radius: 40px;
    padding: 28rpx 0;
    font-size: 36rpx;
    font-weight: 700;
    box-shadow: 0 12px 48px rgba(106, 13, 173, 0.35);
    transition: all 0.3s ease;
    border: none;
  }

  .join:active {
    transform: scale(0.96);
    box-shadow: 0 6px 24px rgba(106, 13, 173, 0.25);
  }

  .join[disabled] {
    opacity: 0.7;
    background: linear-gradient(135deg, #dda0dd 0%, #e6d9ff 100%);
    box-shadow: 0 4px 16px rgba(106, 13, 173, 0.1);
  }
  </style>
