<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>入团申请审核</span>
          <el-select v-if="clubs.length > 1" v-model="currentClubId" placeholder="选择社团" @change="handleClubChange">
            <el-option
              v-for="item in clubs"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
          <span v-else-if="clubs.length === 1" class="current-club">{{ clubs[0].name }}</span>
        </div>
      </template>

      <div v-if="!currentClubId && clubs.length === 0">
        <el-empty description="您没有管理的社团" />
      </div>

      <div v-else class="table-container">
        <el-table v-loading="loading" :data="list" style="width: 100%">
          <el-table-column prop="user.name" label="姓名" width="120" />
          <el-table-column prop="user.student_no" label="学号" width="150" />
          <el-table-column prop="user.college" label="学院" width="150" />
          <el-table-column prop="created_at" label="申请时间" width="180">
            <template #default="scope">
              {{ formatTime(scope.row.created_at) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <el-button type="success" size="small" @click="handleAudit(scope.row, 'approved')">通过</el-button>
              <el-button type="danger" size="small" @click="handleAudit(scope.row, 'rejected')">拒绝</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { getManagedClubs, getPendingMemberships, approveMembership, rejectMembership } from '@/api/club'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const loading = ref(false)
const clubs = ref([])
const currentClubId = ref(null)
const list = ref([])

const formatTime = (time) => {
  if (!time) return ''
  return new Date(time).toLocaleString()
}

const fetchManagedClubs = async () => {
  if (!userStore.userInfo?.id) return
  try {
    const res = await getManagedClubs(userStore.userInfo.id)
    clubs.value = res || []
    if (clubs.value.length > 0) {
        currentClubId.value = clubs.value[0].id
        getList()
    }
  } catch (error) {
    console.error(error)
  }
}

const getList = async () => {
  if (!currentClubId.value) return
  loading.value = true
  try {
    const res = await getPendingMemberships(currentClubId.value)
    // 后端返回结构为 { list: [], pagination: {} }
    list.value = res?.list || []
  } catch (error) {
    console.error(error)
    list.value = []
  } finally {
    loading.value = false
  }
}

const handleClubChange = () => {
  getList()
}

const handleAudit = (row, status) => {
  const actionText = status === 'approved' ? '通过' : '拒绝'
  ElMessageBox.confirm(`确定要${actionText} "${row.user.name}" 的入团申请吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: status === 'approved' ? 'success' : 'warning'
  }).then(async () => {
    try {
      if (status === 'approved') {
          await approveMembership(currentClubId.value, row.id)
      } else {
          await rejectMembership(currentClubId.value, row.id)
      }
      
      ElMessage.success('操作成功')
      getList()
    } catch (error) {
      // Error handled by interceptor
    }
  }).catch(() => {})
}

onMounted(() => {
  fetchManagedClubs()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
  min-height: 100vh;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  color: #333;
  border-radius: 12px;
  margin: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.current-club {
    font-weight: bold;
    color: #667eea;
    font-size: 15px;
    padding: 8px 16px;
    background-color: #f0f4ff;
    border-radius: 8px;
}
/* Selector styles */
.el-select {
    min-width: 200px;
}
.el-select .el-input__wrapper {
    border-radius: 8px;
    transition: all 0.3s ease;
}
.el-select .el-input__wrapper:hover {
    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
}
.el-select .el-select__caret {
    color: #667eea;
}
/* Card styles */
.el-card {
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  border: none;
  overflow: hidden;
}
.el-card__header {
  padding: 20px;
  border-bottom: none;
}
.el-card__body {
  padding: 20px;
}
/* Table styles */
.table-container {
  overflow-x: auto;
  margin: 20px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.el-table {
  border-radius: 8px;
  overflow: hidden;
  border: none;
  width: 100%;
}
.el-table th {
  background: linear-gradient(135deg, #f8f9ff 0%, #eef2ff 100%);
  border-bottom: 1px solid #e2e8f0;
  color: #667eea;
  font-weight: 600;
  font-size: 14px;
}
.el-table td {
  border-bottom: 1px solid #f1f5f9;
  font-size: 14px;
  padding: 12px 8px;
}
.el-table tr:hover {
  background-color: #f8fafc;
}
.el-table--enable-row-transition .el-table__body td {
  transition: background-color 0.3s ease;
}
/* Empty state styles */
.el-empty {
  padding: 40px 0;
}
/* Button styles */
.el-table .el-button {
  border-radius: 6px;
  padding: 4px 12px;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.3s ease;
  margin-right: 8px;
}
.el-table .el-button--success {
  background-color: #d1fae5;
  border-color: #a7f3d0;
  color: #059669;
}
.el-table .el-button--success:hover {
  background-color: #a7f3d0;
  border-color: #6ee7b7;
  color: #047857;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(10, 175, 100, 0.3);
}
.el-table .el-button--danger {
  background-color: #fee2e2;
  border-color: #fecaca;
  color: #ef4444;
}
.el-table .el-button--danger:hover {
  background-color: #fecaca;
  border-color: #fca5a5;
  color: #dc2626;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}
</style>
