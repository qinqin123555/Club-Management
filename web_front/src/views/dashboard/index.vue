<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card class="box-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span><el-icon><Bell /></el-icon> 最新公告</span>
            </div>
          </template>
          <div v-loading="loadingAnn">
             <div v-if="announcements.length > 0" class="list-wrapper">
               <div v-for="item in announcements" :key="item.id" class="list-item">
                 <span class="item-title text-ellipsis">{{ item.title }}</span>
                 <span class="item-club text-muted">{{ item.club?.name }}</span>
                 <span class="item-time text-muted">{{ formatDate(item.created_at) }}</span>
               </div>
             </div>
             <el-empty v-else description="暂无公告" />
          </div>
        </el-card>

        <el-card class="box-card" shadow="hover" style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span><el-icon><Calendar /></el-icon> 近期活动</span>
            </div>
          </template>
           <div v-loading="loadingAct">
             <div v-if="activities.length > 0" class="list-wrapper">
               <div v-for="item in activities" :key="item.id" class="list-item" @click="openActivity(item.id)" style="cursor: pointer;">
                 <span class="item-title text-ellipsis">{{ item.subject }}</span>
                 <span class="item-club text-muted">{{ item.club?.name }}</span>
                 <span class="item-time text-muted">{{ item.time }}</span>
               </div>
             </div>
             <el-empty v-else description="暂无活动" />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card class="box-card user-card" shadow="hover">
          <div class="user-info">
            <el-avatar :size="80" :src="userStore.userInfo?.avatar" />
            <h3>{{ userStore.userInfo?.name }}</h3>
            <p>{{ userStore.userInfo?.college }} - {{ userStore.userInfo?.student_no }}</p>
          </div>
          <el-divider />
          <div class="user-stats">
             <div class="stat-item">
               <div class="stat-val">{{ userStore.userInfo?.club_count || 0 }}</div>
               <div class="stat-label">已加入社团</div>
             </div>
             <div class="stat-item">
               <div class="stat-val">{{ userStore.userInfo?.activity_count || 0 }}</div>
               <div class="stat-label">参与活动</div>
             </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAnnouncements, getActivities } from '@/api/public'
import { useUserStore } from '@/stores/user'
import { Bell, Calendar } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

import { useRouter } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()
const loadingAnn = ref(false)
const announcements = ref([])
const loadingAct = ref(false)
const activities = ref([])

const getAnnList = async () => {
  loadingAnn.value = true
  try {
    const res = await getAnnouncements({ pageSize: 5 })
    announcements.value = res.list
  } finally {
    loadingAnn.value = false
  }
}

const getActList = async () => {
  loadingAct.value = true
  try {
    const res = await getActivities({ pageSize: 5 })
    activities.value = res.list
  } finally {
    loadingAct.value = false
  }
}

const openActivity = (id) => {
  router.push(`/activities/${id}`)
}

const formatDate = (str) => {
  return dayjs(str).format('MM-DD HH:mm')
}

onMounted(async () => {
  if (!userStore.userInfo) {
    await userStore.getUserInfo()
  }
  getAnnList()
  getActList()
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  min-height: 100vh;
  background: transparent;
  color: #d0d0d0;
  border-radius: 12px;
  margin: 20px;
}
.box-card {
  margin-bottom: 20px;
  border-radius: 15px;
  box-shadow: 0 8px 25px rgba(138, 43, 226, 0.15);
  border: 2px solid rgba(138, 43, 226, 0.2);
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(15px);
}
.card-header {
  display: flex;
  align-items: center;
  font-weight: bold;
  font-size: 16px;
  color: #20b2aa;
  padding: 16px 20px !important;
  background: linear-gradient(135deg, rgba(138, 43, 226, 0.1) 0%, rgba(32, 178, 170, 0.1) 100%);
  border-bottom: 2px solid rgba(138, 43, 226, 0.2);
}
.card-header .el-icon {
  margin-right: 8px;
  font-size: 18px;
  color: #20b2aa;
  background: rgba(32, 178, 170, 0.2);
  padding: 6px;
  border-radius: 8px;
}
.list-item {
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(138, 43, 226, 0.1);
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  cursor: pointer;
  align-items: center;
}
.list-item:hover {
  background-color: rgba(32, 178, 170, 0.1);
  transform: translateX(10px) scale(1.02);
  box-shadow: inset 4px 0 0 0 #20b2aa, 0 5px 15px rgba(32, 178, 170, 0.2);
  border-color: rgba(32, 178, 170, 0.3);
}
.list-item:last-child {
  border-bottom: none;
}
.list-item:active {
  background-color: rgba(32, 178, 170, 0.2);
}
.item-title {
  flex: 1;
  font-size: 15px;
  color: #d0d0d0;
  font-weight: 500;
  margin-right: 15px;
}
.item-club {
  width: 140px;
  text-align: right;
  font-size: 13px;
  color: #a0a0a0;
}
.item-time {
  width: 110px;
  text-align: right;
  font-size: 12px;
  color: #808080;
}
.text-muted {
  color: #808080;
}
.text-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.user-card {
  text-align: center;
  background: linear-gradient(135deg, #8a2be2 0%, #4682b4 50%, #20b2aa 100%);
  color: white;
  border-radius: 15px;
  box-shadow: 0 10px 35px rgba(138, 43, 226, 0.4);
  border: 2px solid rgba(138, 43, 226, 0.3);
  animation: userCardPulse 3s ease-in-out infinite;
}

@keyframes userCardPulse {
  0%, 100% { box-shadow: 0 10px 35px rgba(138, 43, 226, 0.4); }
  50% { box-shadow: 0 10px 45px rgba(138, 43, 226, 0.6); }
}

.user-info {
  padding: 20px 20px 15px;
}
.user-info h3 {
  margin: 15px 0 8px;
  font-size: 20px;
  font-weight: 600;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  background: linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.8) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.user-info p {
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  margin: 0;
}
.user-stats {
  display: flex;
  justify-content: space-around;
  padding: 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  margin: 0 15px 15px;
  backdrop-filter: blur(10px);
}
.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.stat-val {
  font-size: 24px;
  font-weight: bold;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}
.stat-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 5px;
  font-weight: 400;
}
</style>
