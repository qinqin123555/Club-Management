<template>
  <view class="container">
    <view class="filters">
      <input class="search" placeholder="搜索社团" v-model="keyword" @confirm="doSearch" />
      <scroll-view class="chips" scroll-x>
        <view class="chipwrap">
          <button v-for="c in chipList" :key="c.key" class="chip" :class="activeChipClass(c)" @tap="setCat(c)">{{ c.name }}</button>
        </view>
      </scroll-view>
    </view>
    <view class="grid">
      <view v-for="item in list" :key="item.id" class="card" @tap="goDetail(item.id)">
        <image :src="item.logo" mode="aspectFill" class="logo" />
        <view class="info">
          <text class="name">{{ item.name }}</text>
          <text class="intro">{{ item.intro }}</text>
          <view class="meta">
            <text class="count">{{ (item.activities||[]).length }}个活动</text>
            <button class="act" v-if="btnState(item.id)==='join'" @tap.stop="join(item.id)">加入</button>
            <button class="act" v-else-if="btnState(item.id)==='manage'" @tap.stop="goDetail(item.id)">管理</button>
            <button class="act danger" v-else-if="btnState(item.id)==='exit'" @tap.stop="exitClub(item.id)">退出</button>
            <button class="act disabled" v-else @tap.stop>审批中</button>
          </view>
        </view>
      </view>
    </view>
    <view v-if="loading" class="loading">加载中...</view>
    <view v-if="!loading && list.length===0" class="empty">暂无社团</view>
  </view>
</template>

<script>
import { request } from '../../utils/request.js'
import { go } from '../../utils/router.js'
export default {
  data() {
    return { list: [], page: 1, pageSize: 10, total: 0, keyword: '', chipKeyword: '', selectedChipKey: 'cat-0', categories: [], categoryId: 0, loading: false, hasMore: true, chipList: [ {id:0,key:'cat-0',name:'全部', mock:false} ], memberships: {} }
  },
  computed: {
    totalPages() { return Math.max(1, Math.ceil(this.total / this.pageSize)) },
    categoryLabel() { return this.categoryId ? (this.categories.find(c=>c.id===this.categoryId)?.name||'全部类别') : '全部类别' }
  },
  async onShow() { if (!this.categories.length) await this.fetchCategories(); await this.fetchMemberships(); this.resetAndFetch() },
  onReachBottom() { this.loadMore() },
  methods: {
    async fetchCategories() {
      try {
        const data = await request({ url: '/public/categories', method: 'GET', data: { page: 1, pageSize: 100 } })
        this.categories = data.list || []
        const more = (this.categories||[]).map(c=>({id:c.id,key:'cat-'+c.id,name:c.name, mock:false}))
        this.chipList = [{id:0,key:'cat-0',name:'全部', mock:false}, ...more]
        this.appendMockCategories()
      } catch(e) {}
    },
    appendMockCategories() {
      const presets = ['文学类','音乐类','志愿服务','社会实践','电竞类','摄影类','创业类']
      // 去重后随机取3个
      const existNames = new Set(this.chipList.map(i=>i.name))
      const candidates = presets.filter(n=>!existNames.has(n))
      for (let i=0; i<Math.min(3, candidates.length); i++) {
        const idx = Math.floor(Math.random() * candidates.length)
        const name = candidates.splice(idx,1)[0]
        this.chipList.push({ id: 0, key: 'mock-'+name, name, mock: true })
      }
    },
    async fetchMemberships() {
      try {
        const data = await request({ url: '/student/memberships/my', method: 'GET', data: { page: 1, pageSize: 200 } })
        const ms = data.list || []
        const m = {}
        ms.forEach(it=>{ m[it.club_id || (it.club && it.club.id) ] = { status: it.status, role: it.role } })
        this.memberships = m
      } catch(e) { this.memberships = {} }
    },
    async fetch(append=false) {
      this.loading = true
      const kw = this.keyword || this.chipKeyword
      const data = await request({ url: `/public/clubs`, method: 'GET', data: { page: this.page, pageSize: this.pageSize, keyword: kw, categoryId: this.categoryId || '' } })
      const items = data.list || []
      const p = data.pagination || { total: 0 }
      this.total = p.total || 0
      this.list = append ? (this.list.concat(items)) : items
      this.hasMore = this.list.length < this.total
      this.loading = false
    },
    loadMore() { if (this.loading || !this.hasMore) return; this.page++; this.fetch(true) },
    resetAndFetch() { this.page = 1; this.hasMore = true; this.list = []; this.fetch(false) },
    goDetail(id) { go('clubsDetail', { id }) },
    doSearch() { this.chipKeyword = ''; this.resetAndFetch() },
    onCatChange(e) { const idx = Number(e.detail.value||0); const item = this.categories[idx]; this.categoryId = item ? item.id : 0; this.resetAndFetch() },
    setCat(c) {
      this.selectedChipKey = c.key
      if (c.mock) { this.chipKeyword = c.name; this.categoryId = 0 }
      else { this.categoryId = c.id || 0; this.chipKeyword = '' }
      this.resetAndFetch()
    },
    activeChipClass(c) {
      return c.key === this.selectedChipKey ? 'on' : ''
    },
    btnState(cid) {
      const m = this.memberships[cid]
      if (!m) return 'join'
      if (m.status === 'quit' || m.status === 'rejected') return 'join'
      if (m.status === 'approved') {
        if (m.role === 'leader' || m.role === 'advisor') return 'manage'
        return 'exit'
      }
      return 'pending'
    },
    async join(cid) {
      try { await request({ url: `/student/clubs/${cid}/apply`, method: 'POST' }); uni.showToast({ title: '已申请' }); await this.fetchMemberships() } catch(e) {}
    },
    async exitClub(cid) {
      try { await request({ url: `/student/clubs/${cid}/exit`, method: 'POST' }); uni.showToast({ title: '已退出' }); await this.fetchMemberships() } catch(e) {}
    }
  }
}
</script>

<style>
.container { padding: 0 32rpx 32rpx 32rpx; background: linear-gradient(135deg, #f5f0ff 0%, #e6d9ff 100%); min-height:100vh; position: relative; overflow: hidden }

/* 装饰元素 */
.container::before {
  content: '';
  position: absolute;
  top: -150rpx;
  left: -150rpx;
  width: 500rpx;
  height: 500rpx;
  background: rgba(106, 13, 173, 0.08);
  border-radius: 50%;
  z-index: 0;
}

.container::after {
  content: '';
  position: absolute;
  bottom: -200rpx;
  right: -200rpx;
  width: 600rpx;
  height: 600rpx;
  background: rgba(138, 43, 226, 0.08);
  border-radius: 50%;
  z-index: 0;
}

.filters {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  align-items: stretch;
  margin: 32rpx 0 24rpx 0;
  background: white;
  border-radius: 24px;
  padding: 32rpx;
  box-shadow: 0 12px 48px rgba(106, 13, 173, 0.15);
  border: 1px solid #f0e6fa;
  position: relative;
  z-index: 1;
}

.search {
  flex: 1;
  border: 3px solid #cbb2ff;
  border-radius: 32px;
  padding: 24rpx 36rpx;
  background: white;
  font-size: 34rpx;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(106, 13, 173, 0.1);
}

.search:focus {
  border-color: #6a0dad;
  box-shadow: 0 0 0 8rpx rgba(106, 13, 173, 0.2);
  transform: translateY(-2rpx);
}

.chips {
  margin-top: 8rpx;
  white-space: nowrap;
}

.chipwrap {
  display: flex;
  gap: 16rpx;
  flex-wrap: nowrap;
  padding: 8rpx 4rpx;
}

.chip {
  padding: 16rpx 32rpx;
  border: 3px solid #cbb2ff;
  border-radius: 32px;
  background: white;
  color: #6a0dad;
  font-size: 30rpx;
  font-weight: 600;
  flex-shrink: 0;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(106, 13, 173, 0.08);
}

.chip.on {
  background: linear-gradient(135deg, #6a0dad 0%, #8a2be2 100%);
  border-color: #6a0dad;
  color: white;
  box-shadow: 0 6px 24px rgba(106, 13, 173, 0.3);
}

.chip:active {
  transform: scale(0.95);
}

.grid {
  display: flex;
  flex-wrap: wrap;
  margin: -16rpx;
  position: relative;
  z-index: 1;
}

.card {
  width: calc(50% - 32rpx);
  margin: 16rpx;
  box-sizing: border-box;
  background: white;
  border-radius: 24px;
  padding: 24rpx;
  box-shadow: 0 12px 48px rgba(106, 13, 173, 0.18);
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  border: 1px solid #f0e6fa;
}

.card:active {
  transform: scale(0.96);
  box-shadow: 0 6px 24px rgba(106, 13, 173, 0.12);
}

.logo {
  width: 100%;
  height: 280rpx;
  border-radius: 16px;
  background: linear-gradient(135deg, #f0e6fa 0%, #e6d9ff 100%);
  box-shadow: 0 4px 16px rgba(106, 13, 173, 0.1);
}

.info {
  margin-top: 24rpx;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.name {
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 38rpx;
  color: #330066;
  line-height: 1.3;
}

.intro {
  color: #7b68ee;
  margin-top: 12rpx;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 44rpx;
  min-height: 88rpx;
  font-size: 30rpx;
}

.meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  margin-top: 24rpx;
}

.count {
  color: #9370db;
  font-size: 26rpx;
  font-weight: 600;
}

.act {
  padding: 12rpx 28rpx;
  border: 3px solid #6a0dad;
  color: #6a0dad;
  border-radius: 28px;
  background: white;
  font-size: 28rpx;
  font-weight: 700;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(106, 13, 173, 0.1);
}

.act:active {
  background: linear-gradient(135deg, #f0e6fa 0%, #e6d9ff 100%);
  transform: scale(0.95);
}

.act.on {
  background: linear-gradient(135deg, #6a0dad 0%, #8a2be2 100%);
  color: white;
  box-shadow: 0 6px 24px rgba(106, 13, 173, 0.3);
}

.danger {
  border-color: #c71585;
  color: #c71585;
}

.danger:active {
  background: linear-gradient(135deg, #fff0f5 0%, #ffd1dc 100%);
}

.disabled {
  border-color: #cbb2ff;
  color: #cbb2ff;
  background: #faf5ff;
}

.loading {
  text-align: center;
  color: #6a0dad;
  padding: 40rpx;
  font-size: 34rpx;
  font-weight: 600;
  position: relative;
  z-index: 1;
}

.empty {
  text-align: center;
  color: #7b68ee;
  padding: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
  font-size: 34rpx;
  font-weight: 600;
  position: relative;
  z-index: 1;
}
</style>
