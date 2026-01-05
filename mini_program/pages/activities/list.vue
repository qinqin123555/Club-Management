<template>
  <view class="container">
    <view class="seg">
      <text :class="['seg-item', status==='approved' ? 'active' : '']" @tap="switchStatus('approved')">已加入</text>
      <text :class="['seg-item', status==='pending' ? 'active' : '']" @tap="switchStatus('pending')">申请中</text>
    </view>
    <view v-for="it in items" :key="it.clubId" class="row" @tap="onCardTap(it.clubId)">
      <view class="info">
        <text class="title">{{ it.clubName }}</text>
        <text class="meta">社长：{{ it.leaderName || '未知' }}</text>
      </view>
      <text v-if="status==='approved'" class="enter" @tap="goClub(it.clubId)">点击进入</text>
    </view>
    <view v-if="!loading && items.length===0" class="empty-container">
      <text class="empty-text">暂无加入的社团</text>
      <text class="empty-text">点击下方按钮发现更多精彩社团</text>
      <button class="empty-btn" @tap="goHome">探索社团</button>
    </view>
  </view>
</template>

<script>
import { request } from '../../utils/request.js'
import { go, switchTo } from '../../utils/router.js'
export default {
  data() { 
    return { 
      status: 'approved',
      items: [],
      leadersMap: {},
      loading: false
    } 
  },
  onShow() { this.fetch() },
  methods: {
    goHome() { switchTo('clubsList') },
    switchStatus(s) {
      if (this.status === s) return
      this.status = s
      this.fetch()
    },
    async fetch() {
      this.loading = true
      try {
        const data = await request({ url: '/student/memberships/my', method: 'GET', data: { page: 1, pageSize: 200, status: this.status } })
        const list = data.list || []
        const items = list.map(it => {
          const club = it.club || {}
          return {
            clubId: it.club_id || club.id,
            clubName: club.name || '',
            leaderName: this.leadersMap[it.club_id || club.id] || ''
          }
        }).filter(it => !!it.clubId)
        this.items = items
        const ids = Array.from(new Set(items.map(i => i.clubId))).filter(Boolean)
        await this.fetchLeaders(ids)
      } catch(e) {
        this.items = []
      }
      this.loading = false
    },
    onCardTap(id) {
      if (this.status !== 'approved') return
      this.goClub(id)
    },
    goClub(id) { if (!id) return; go('clubHome', { id }) },
    async fetchLeaders(ids) {
      const pending = ids.filter(id => !(id in this.leadersMap))
      if (!pending.length) return
      try {
        const results = await Promise.all(pending.map(id => request({ url: `/public/clubs/${id}`, method: 'GET' })))
        results.forEach((data, idx) => {
          const id = pending[idx]
          const leaders = data.leaders || []
          let leaderName = ''
          for (let i = 0; i < leaders.length; i++) {
            const m = leaders[i] || {}
            if ((m.role || '').toLowerCase() === 'leader') {
              leaderName = (m.user && m.user.name) || ''
              break
            }
          }
          if (!leaderName && leaders.length > 0) {
            leaderName = (leaders[0].user && leaders[0].user.name) || ''
          }
          this.leadersMap[id] = leaderName
        })
        this.items = this.items.map(it => ({ ...it, leaderName: this.leadersMap[it.clubId] || it.leaderName }))
      } catch(e) {}
    }
  }
}
</script>

<style>
.container { padding:12px; background:#f0e6fa; min-height:100vh; display:flex; flex-direction:column }
.seg { display:flex; gap:12px; align-items:center; margin-bottom:16px; background:#e6e6fa; border:2px solid #dda0dd; border-radius:16px; padding:8px; flex-shrink:0; box-shadow:0 4px 12px rgba(138, 43, 226, 0.1) }
.seg-item { flex:1; text-align:center; padding:10px 0; border-radius:12px; color:#7b68ee; font-size:15px; transition: all 0.3s ease }
.seg-item.active { background:#8a2be2; color:#fff; font-weight:600; box-shadow:0 4px 12px rgba(138, 43, 226, 0.2) }
.row { padding:16px; background:#fff; border:2px solid #e6e6fa; border-radius:16px; box-shadow:0 6px 20px rgba(138, 43, 226, 0.1); display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; flex-shrink:0; transition: all 0.3s ease }
.row:active { transform:scale(0.98) }
.row:last-child { margin-bottom:0 }
.info { display:flex; flex-direction:column; flex:1 }
.title { font-weight:700; color:#2c004e; font-size:16px }
.meta { display:block; color:#7b68ee; margin-top:6px; font-size:14px }
.enter { color:#8a2be2; font-weight:700; font-size:15px; padding:8px 16px; background:#f0e6fa; border-radius:12px; box-shadow:0 2px 8px rgba(138, 43, 226, 0.15) }
.empty { text-align:center; color:#888; padding:12px }
.empty-container { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:40px 20px }
.empty-text { color:#7b68ee; font-size:14px; text-align:center; line-height:1.6; margin-bottom:8px }
.empty-btn { margin-top:24px; background:linear-gradient(135deg,#8a2be2 0%, #9370db 100%); color:#fff; font-size:15px; padding:0 32px; border-radius:24px; font-weight:600; box-shadow:0 6px 16px rgba(138, 43, 226, 0.2); transition: all 0.3s ease }
.empty-btn:active { transform:scale(0.98) }
</style>
