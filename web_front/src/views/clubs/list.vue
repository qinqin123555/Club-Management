<template>
  <div class="app-container">
    <el-card class="filter-container" shadow="never">
      <el-form :inline="true" :model="queryParams" class="demo-form-inline">
        <el-form-item label="社团名称">
          <el-input v-model="queryParams.keyword" placeholder="请输入社团名称" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never">
      <div class="table-container">
        <el-table v-loading="loading" :data="list" border style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column label="社团LOGO" width="100" align="center">
            <template #default="scope">
              <el-avatar :size="50" :src="scope.row.logo || defaultLogo" shape="square" />
            </template>
          </el-table-column>
          <el-table-column prop="name" label="社团名称" min-width="150" />
          <el-table-column prop="category.name" label="社团分类" width="120" align="center" />
          <el-table-column prop="role" label="我的角色" width="120" align="center">
            <template #default="scope">
              <el-tag :type="getRoleType(scope.row.role)">{{ getRoleLabel(scope.row.role) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="intro" label="简介" min-width="200" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.intro || '暂无简介' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" align="center" fixed="right">
            <template #default="scope">
              <el-button 
                type="danger" 
                link 
                :disabled="!isSchoolAdmin"
                @click="handleDissolve(scope.row)"
              >
                解散社团
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.page"
          v-model:page-size="queryParams.size"
          :page-sizes="[10, 20, 30, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { getManagedClubs, dissolveClub } from '@/api/club'
import { Search, Refresh } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessageBox, ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const defaultLogo = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

const isSchoolAdmin = computed(() => userStore.userInfo?.role === 'admin')

const queryParams = reactive({
  page: 1,
  size: 10,
  keyword: ''
})

const currentClub = ref(null)

const getRoleLabel = (role) => {
  const map = {
    'leader': '社长',
    'advisor': '管理员',
    'member': '成员',
    'admin': '学校管理员'
  }
  return map[role] || role
}

const getRoleType = (role) => {
  if (role === 'leader') return 'danger'
  if (role === 'advisor') return 'warning'
  if (role === 'admin') return 'success'
  return 'info'
}

const getList = async () => {
  if (!userStore.userInfo?.id) return
  loading.value = true
  try {
    const res = await getManagedClubs(userStore.userInfo.id, queryParams)
    
    // Handle array response from backend
    const rawList = Array.isArray(res) ? res : (res.list || [])
    
    // Filter by keyword if needed (client-side filtering)
    let filtered = rawList
    if (queryParams.keyword) {
      const keyword = queryParams.keyword.toLowerCase()
      filtered = rawList.filter(item => 
        item.name.toLowerCase().includes(keyword)
      )
    }
    
    total.value = filtered.length
    
    // Client-side pagination
    const start = (queryParams.page - 1) * queryParams.size
    const end = start + queryParams.size
    list.value = filtered.slice(start, end)
    
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.page = 1
  getList()
}

const resetQuery = () => {
  queryParams.keyword = ''
  handleQuery()
}

const handleSizeChange = (val) => {
  queryParams.size = val
  getList()
}

const handleCurrentChange = (val) => {
  queryParams.page = val
  getList()
}

const handleDissolve = (club) => {
  ElMessageBox.confirm(
    `确定要解散社团"${club.name}"吗？此操作不可恢复！`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(async () => {
      try {
        await dissolveClub(club.id)
        ElMessage.success('社团已解散')
        getList()
      } catch (error) {
        console.error(error)
      }
    })
    .catch(() => {})
}

onMounted(() => {
  if (userStore.userInfo?.id) {
    getList()
  } else {
    // Wait for user info if not ready
    const unwatch = userStore.$subscribe((mutation, state) => {
      if (state.userInfo?.id) {
        getList()
        unwatch()
      }
    })
  }
})
</script>

<style scoped>
.app-container {
  padding: 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  color: #333;
}
.filter-container {
  margin-bottom: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  border: none;
  overflow: hidden;
}
.filter-container .el-card__body {
  padding: 20px;
}
.filter-container .el-form-item {
  margin-bottom: 0;
}
.filter-container .el-input {
  border-radius: 8px;
  transition: all 0.3s ease;
}
.filter-container .el-input:hover .el-input__wrapper {
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
}
.filter-container .el-button {
  border-radius: 8px;
  padding: 8px 20px;
  font-weight: 500;
  transition: all 0.3s ease;
}
.filter-container .el-button--primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
}
.filter-container .el-button--primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}
.filter-container .el-button--default {
  color: #64748b;
  border-color: #e2e8f0;
}
.filter-container .el-button--default:hover {
  background-color: #f8fafc;
  border-color: #cbd5e1;
  color: #475569;
}
.el-card {
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  border: none;
  overflow: hidden;
}
.table-container {
  overflow-x: auto;
  margin: 0 20px 20px;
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
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  padding: 0 20px 20px;
}
.pagination-container .el-pagination {
  --el-pagination-active-bg-color: #667eea;
  --el-pagination-button-bg-color: transparent;
  --el-pagination-button-border-color: #e2e8f0;
  --el-pagination-button-hover-bg-color: #f8fafc;
  --el-pagination-button-hover-color: #667eea;
  --el-pagination-button-color: #64748b;
  --el-pagination-page-size-bg-color: #fff;
}
.pagination-container .el-pagination__sizes .el-input__wrapper {
  border-radius: 8px;
}
.pagination-container .el-pagination .el-button {
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}
.pagination-container .el-pagination .el-pager li {
  border-radius: 8px;
  min-width: 32px;
  height: 32px;
  line-height: 32px;
  margin: 0 4px;
  transition: all 0.3s ease;
}
.pagination-container .el-pagination .el-pager li:hover {
  background-color: #f8fafc;
  color: #667eea;
}
.pagination-container .el-pagination .el-pager li.is-active {
    background-color: #667eea;
    color: white;
    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
  }
  /* Tag styles */
  .el-tag {
    border-radius: 12px;
    padding: 4px 12px;
    font-size: 12px;
    transition: all 0.3s ease;
    font-weight: 500;
  }
  .el-tag--danger {
    background-color: #fee2e2;
    border-color: #fecaca;
    color: #ef4444;
  }
  .el-tag--warning {
    background-color: #fef3c7;
    border-color: #fde68a;
    color: #d97706;
  }
  .el-tag--success {
    background-color: #d1fae5;
    border-color: #a7f3d0;
    color: #059669;
  }
  .el-tag--info {
    background-color: #dbeafe;
    border-color: #bfdbfe;
    color: #3b82f6;
  }
  /* Table button styles */
  .el-table .el-button {
    border-radius: 6px;
    padding: 4px 12px;
    font-size: 13px;
    transition: all 0.3s ease;
  }
  .el-table .el-button--text {
    color: #ef4444;
    font-weight: 500;
  }
  .el-table .el-button--text:hover {
    color: #dc2626;
    background-color: #fef2f2;
  }
  /* Avatar styles */
  .el-avatar {
    border-radius: 8px;
    transition: transform 0.3s ease;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
  .el-avatar:hover {
    transform: scale(1.1);
  }
  .detail-header {
    display: flex;
    gap: 20px;
    margin-bottom: 20px;
  }
  .detail-logo {
    width: 100px;
    height: 100px;
    border-radius: 8px;
    object-fit: cover;
  }
  .detail-info p {
    margin: 8px 0;
    color: #606266;
  }
</style>
