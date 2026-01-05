<template>
  <div class="common-layout">
    <el-container class="layout-container">
      <el-aside width="220px" class="aside">
        <div class="logo">
          <img src="@/assets/logo.svg" alt="Logo" class="logo-img" />
          <span class="logo-text">高校社团管理系统</span>
        </div>
        <el-menu active-text-color="#409EFF" background-color="#304156" class="el-menu-vertical" text-color="#bfcbd9"
          :default-active="$route.path" router>
          <el-menu-item index="/dashboard">
            <el-icon>
              <House />
            </el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-sub-menu index="1">
            <template #title>
              <el-icon>
                <Key />
              </el-icon>
              <span>权限管理</span>
            </template>
            <el-menu-item index="/permission/users">用户管理</el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="2">
            <template #title>
              <el-icon>
                <School />
              </el-icon>
              <span>社团管理</span>
            </template>
            <el-menu-item index="/clubs/list">社团列表</el-menu-item>
            <el-menu-item index="/clubs/audit">入团申请审核</el-menu-item>
            <el-menu-item v-if="userStore.userInfo?.role === 'admin' || userStore.userInfo?.role?.code === 'admin'" index="/admin/club/audit">社团创建审批</el-menu-item>
          </el-sub-menu>
          <el-menu-item index="/admin/attendance">
            <el-icon>
              <Timer />
            </el-icon>
            <span>考勤管理</span>
          </el-menu-item>
          <el-menu-item index="/announcement">
            <el-icon>
              <Bell />
            </el-icon>
            <span>公告管理</span>
          </el-menu-item>
          <el-menu-item index="/logs">
            <el-icon>
              <Document />
            </el-icon>
            <span>管理日志</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header class="header">
          <div class="header-left">
            <el-icon class="collapse-btn">
              <Expand />
            </el-icon>
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
              <el-breadcrumb-item>{{ $route.meta.title }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
          <div class="header-right">
            <el-dropdown>
              <span class="el-dropdown-link">
                {{ userStore.userInfo?.name || 'Admin' }}
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="goToProfile">个人中心</el-dropdown-item>
                  <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>
        <el-main>
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { House, Key, School, User, Setting, Expand, ArrowDown, Timer, Bell, Document } from '@element-plus/icons-vue'

const userStore = useUserStore()
const router = useRouter()

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}

const goToProfile = () => {
  router.push('/profile')
}
</script>

<style scoped>
/* 整体布局 */
.common-layout {
  height: 100vh;
  background: linear-gradient(-45deg, #0a0a0f, #1a1a2e, #16213e, #0f0f1e);
  background-size: 400% 400%;
  animation: gradientBackground 15s ease infinite;
  overflow: hidden;
}

@keyframes gradientBackground {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.layout-container {
  height: 100vh;
  display: flex;
  gap: 30px;
  padding: 30px;
  box-sizing: border-box;
  backdrop-filter: blur(15px);
}

/* 侧边栏 */
.aside {
  background: rgba(138, 43, 226, 0.15);
  backdrop-filter: blur(30px);
  border: 2px solid rgba(138, 43, 226, 0.3);
  border-radius: 30px;
  color: #e8e8e8;
  display: flex;
  flex-direction: column;
  box-shadow: 0 15px 50px rgba(138, 43, 226, 0.25);
  overflow: hidden;
  position: relative;
  transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
  transform: perspective(1200px) rotateX(0deg);
}

.aside:hover {
  transform: perspective(1200px) rotateX(5deg) translateZ(15px);
  box-shadow: 0 20px 70px rgba(138, 43, 226, 0.35);
}

.aside::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 8px;
  background: linear-gradient(90deg, #8a2be2, #9370db, #4b0082, #9370db, #8a2be2);
  background-size: 500% 500%;
  animation: gradientSlide 6s ease infinite;
  border-radius: 4px 4px 0 0;
}

@keyframes gradientSlide {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* Logo样式 */
.logo {
  height: 140px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  position: relative;
}

.logo::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(138, 43, 226, 0.6), transparent);
}

.logo::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(138, 43, 226, 0.6), transparent);
}

.logo-img {
  width: 80px;
  height: 80px;
  border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%;
  box-shadow: 0 0 40px rgba(138, 43, 226, 0.6);
  border: 4px solid rgba(138, 43, 226, 0.4);
  transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
  background: linear-gradient(135deg, rgba(138, 43, 226, 0.4), rgba(70, 130, 180, 0.4));
  display: flex;
  align-items: center;
  justify-content: center;
  animation: logoPulse 4s ease-in-out infinite;
}

@keyframes logoPulse {
  0%, 100% { 
    box-shadow: 0 0 40px rgba(138, 43, 226, 0.6); 
    border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%;
  }
  50% { 
    box-shadow: 0 0 60px rgba(138, 43, 226, 0.8); 
    border-radius: 60% 40% 30% 70% / 60% 50% 40% 50%;
  }
}

.logo-img:hover {
  transform: scale(1.3) rotate(15deg);
  box-shadow: 0 0 70px rgba(138, 43, 226, 0.9);
  border-color: rgba(138, 43, 226, 0.7);
  animation-play-state: paused;
}

.logo-text {
  margin-top: 20px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 19px;
  font-weight: 800;
  background: linear-gradient(90deg, #8a2be2, #9370db, #4b0082);
  background-size: 200% 200%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 2px;
  animation: logoTextGradient 3s ease infinite;
  text-shadow: 0 2px 10px rgba(138, 43, 226, 0.3);
}

@keyframes logoTextGradient {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* 菜单样式 */
.el-menu-vertical {
  border-right: none;
  background-color: transparent;
  flex: 1;
  overflow-y: auto;
  padding: 25px;
}

.el-menu-vertical::-webkit-scrollbar {
  width: 10px;
}

.el-menu-vertical::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 5px;
}

.el-menu-vertical::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #8a2be2, #9370db, #4b0082);
  border-radius: 5px;
  border: 2px solid rgba(255, 255, 255, 0.03);
}

.el-menu-vertical::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #8a2be2, #9370db, #4b0082);
  border-color: rgba(255, 255, 255, 0.08);
}

/* 菜单项 */
.el-menu-vertical .el-menu-item,
.el-menu-vertical .el-sub-menu__title {
  background: rgba(138, 43, 226, 0.12);
  border: 2px solid rgba(138, 43, 226, 0.25);
  border-radius: 20px;
  margin: 12px 0;
  padding: 20px 28px;
  color: #e8e8e8;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(138, 43, 226, 0.15);
}

.el-menu-vertical .el-menu-item::before,
.el-menu-vertical .el-sub-menu__title::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.18), transparent);
  transform: translateX(-100%);
  transition: transform 0.7s ease;
}

.el-menu-vertical .el-menu-item:hover::before,
.el-menu-vertical .el-sub-menu__title:hover::before {
  transform: translateX(100%);
}

.el-menu-vertical .el-menu-item:hover,
.el-menu-vertical .el-sub-menu__title:hover {
  background: rgba(138, 43, 226, 0.2);
  color: #ffffff;
  transform: translateX(15px) scale(1.05);
  box-shadow: 0 12px 35px rgba(138, 43, 226, 0.3);
  border-color: rgba(138, 43, 226, 0.6);
}

.el-menu-vertical .el-menu-item.is-active {
  background: linear-gradient(135deg, #8a2be2 0%, #9370db 50%, #4b0082 100%);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 15px 45px rgba(138, 43, 226, 0.5);
  transform: translateX(15px) scale(1.05);
  animation: pulseActive 2.5s ease-in-out infinite;
}

@keyframes pulseActive {
  0%, 100% { box-shadow: 0 15px 45px rgba(138, 43, 226, 0.5); }
  50% { box-shadow: 0 15px 60px rgba(138, 43, 226, 0.7); }
}

/* 菜单图标 */
.el-menu-vertical .el-menu-item .el-icon,
.el-menu-vertical .el-sub-menu__title .el-icon {
  font-size: 24px;
  margin-right: 24px;
  color: inherit;
  transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
  background: rgba(255, 255, 255, 0.12);
  padding: 10px;
  border-radius: 12px;
}

.el-menu-vertical .el-menu-item:hover .el-icon,
.el-menu-vertical .el-sub-menu__title:hover .el-icon {
  transform: scale(1.4) rotate(15deg);
  color: #ffffff;
  background: rgba(255, 255, 255, 0.25);
}

.el-menu-vertical .el-menu-item.is-active .el-icon {
  transform: scale(1.4);
  color: #ffffff;
  background: rgba(255, 255, 255, 0.3);
}

/* 子菜单 */
.el-menu-vertical .el-sub-menu {
  background-color: transparent;
}

.el-menu-vertical .el-sub-menu .el-menu {
  background-color: transparent;
  padding-left: 0;
}

.el-menu-vertical .el-sub-menu .el-menu-item {
  padding-left: 70px !important;
  font-size: 15px;
  margin: 10px 0;
  border-radius: 16px;
  background: rgba(138, 43, 226, 0.1);
  border-color: rgba(138, 43, 226, 0.2);
  box-shadow: 0 3px 15px rgba(138, 43, 226, 0.15);
}

.el-menu-vertical .el-sub-menu .el-menu-item:hover {
  transform: translateX(20px) scale(1.03);
  background: rgba(138, 43, 226, 0.15);
  border-color: rgba(138, 43, 226, 0.4);
}

.el-menu-vertical .el-sub-menu .el-menu-item.is-active {
  background: linear-gradient(135deg, #9370db 0%, #4b0082 100%);
  box-shadow: 0 10px 35px rgba(138, 43, 226, 0.4);
}

/* 子菜单箭头 */
.el-sub-menu__icon-arrow {
  color: inherit;
  transition: all 0.5s ease;
  font-size: 18px;
}

.el-sub-menu__title:hover .el-sub-menu__icon-arrow {
  color: #ffffff;
  transform: rotate(90deg) scale(1.2);
}

/* 头部 */
.header {
  background: rgba(138, 43, 226, 0.15);
  backdrop-filter: blur(30px);
  border: 2px solid rgba(138, 43, 226, 0.3);
  border-radius: 25px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 35px;
  box-shadow: 0 8px 35px rgba(138, 43, 226, 0.25);
  margin-bottom: 30px;
  height: 90px;
  position: relative;
  overflow: hidden;
  transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
}

.header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent);
  transform: translateX(-100%);
  animation: headerShimmer 3s infinite;
}

@keyframes headerShimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.header-left {
  display: flex;
  align-items: center;
  gap: 30px;
  z-index: 1;
}

/* 折叠按钮 */
.collapse-btn {
  color: #d0d0d0;
  cursor: pointer;
  font-size: 26px;
  padding: 14px;
  border-radius: 18px;
  transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
  background: rgba(255, 255, 255, 0.12);
  border: 2px solid rgba(138, 43, 226, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 15px rgba(138, 43, 226, 0.15);
}

.collapse-btn:hover {
  background: linear-gradient(135deg, #8a2be2, #9370db, #4b0082);
  color: white;
  transform: rotate(90deg) scale(1.2);
  box-shadow: 0 10px 35px rgba(138, 43, 226, 0.5);
  border-color: transparent;
}

/* 面包屑 */
.el-breadcrumb {
  color: #e8e8e8;
  font-size: 17px;
  font-weight: 600;
}

.el-breadcrumb__item .el-breadcrumb__inner {
  color: #e8e8e8;
  transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
  padding: 6px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.el-breadcrumb__item .el-breadcrumb__inner:hover {
  color: #ffffff;
  background: rgba(138, 43, 226, 0.2);
  border-color: rgba(138, 43, 226, 0.4);
  transform: translateY(-2px);
  box-shadow: 0 3px 12px rgba(138, 43, 226, 0.3);
}

.el-breadcrumb__item.is-link a {
  color: #8a2be2;
  font-weight: 600;
  position: relative;
}

.el-breadcrumb__item.is-link a::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #8a2be2, #9370db, #4b0082);
  transition: width 0.3s ease;
}

.el-breadcrumb__item.is-link a:hover {
  color: #9370db;
}

.el-breadcrumb__item.is-link a:hover::after {
  width: 100%;
}

/* 用户下拉菜单 */
.el-dropdown-link {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 25px;
  border-radius: 15px;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  background: rgba(255, 255, 255, 0.08);
  border: 2px solid rgba(138, 43, 226, 0.3);
  color: #d0d0d0;
  font-weight: 600;
  font-size: 16px;
  box-shadow: 0 3px 15px rgba(138, 43, 226, 0.15);
  z-index: 1;
}

.el-dropdown-link::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #8a2be2, #9370db, #4b0082);
  border-radius: 15px;
  z-index: -1;
  opacity: 0;
  transition: opacity 0.4s ease;
}

.el-dropdown-link:hover::before {
  opacity: 1;
}

.el-dropdown-link:hover {
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(138, 43, 226, 0.4);
  border-color: transparent;
}

.el-dropdown-link .el-icon {
  transition: all 0.4s ease;
  font-size: 20px;
}

.el-dropdown-link:hover .el-icon {
  transform: rotate(180deg) scale(1.1);
}

/* 下拉菜单内容 */
.el-dropdown-menu {
  background: rgba(138, 43, 226, 0.15);
  backdrop-filter: blur(30px);
  border: 2px solid rgba(138, 43, 226, 0.3);
  border-radius: 15px;
  box-shadow: 0 15px 40px rgba(138, 43, 226, 0.3);
  padding: 15px;
  margin-top: 10px !important;
}

.el-dropdown-menu__item {
  color: #d0d0d0;
  border-radius: 10px;
  margin: 6px 0;
  padding: 12px 20px;
  transition: all 0.4s ease;
  font-size: 14px;
  font-weight: 500;
  position: relative;
  overflow: hidden;
}

.el-dropdown-menu__item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #8a2be2, #9370db, #4b0082);
  transform: translateX(-100%);
  transition: transform 0.4s ease;
  z-index: 0;
}

.el-dropdown-menu__item span {
  position: relative;
  z-index: 1;
}

.el-dropdown-menu__item:hover {
  color: white;
  transform: translateX(5px);
  box-shadow: 0 5px 15px rgba(138, 43, 226, 0.3);
}

.el-dropdown-menu__item:hover::before {
  transform: translateX(0);
}

/* 主内容区域 */
.el-main {
  background: rgba(138, 43, 226, 0.15);
  backdrop-filter: blur(30px);
  border: 2px solid rgba(138, 43, 226, 0.3);
  border-radius: 25px;
  padding: 30px;
  box-shadow: 0 10px 40px rgba(138, 43, 226, 0.2);
  color: #e8e8e8;
  position: relative;
  overflow: hidden;
  transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
}

.el-main::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(138, 43, 226, 0.6), transparent);
}

.el-main::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(138, 43, 226, 0.6), transparent);
}

/* 内容容器内部的所有标题 */
.el-main h1, .el-main h2, .el-main h3, .el-main h4, .el-main h5, .el-main h6 {
  color: #8a2be2;
  font-weight: 700;
  margin-bottom: 20px;
  background: linear-gradient(135deg, #8a2be2, #9370db, #4b0082);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 内容容器内部的按钮 */
.el-main .el-button {
  border-radius: 12px;
  padding: 10px 20px;
  font-weight: 600;
  transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
}

.el-main .el-button--primary {
  background: linear-gradient(135deg, #8a2be2, #9370db);
  border: none;
  box-shadow: 0 4px 15px rgba(138, 43, 226, 0.3);
}

.el-main .el-button--primary:hover {
  background: linear-gradient(135deg, #9370db, #4b0082);
  box-shadow: 0 6px 25px rgba(138, 43, 226, 0.4);
  transform: translateY(-2px) scale(1.05);
}

/* 内容容器内部的卡片 */
.el-main .el-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(211, 84, 0, 0.3);
  border-radius: 18px;
  box-shadow: 0 5px 20px rgba(211, 84, 0, 0.15);
  transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
  position: relative;
  overflow: hidden;
}

.el-main .el-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(211, 84, 0, 0.1), transparent);
  transition: left 0.8s ease;
}

.el-main .el-card:hover::before {
  left: 100%;
}

.el-main .el-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 40px rgba(211, 84, 0, 0.25);
  border-color: rgba(211, 84, 0, 0.5);
}

.el-main .el-card__header {
  border-bottom: 1px solid rgba(211, 84, 0, 0.2);
  color: #e8e8e8;
  font-weight: 600;
  background: rgba(211, 84, 0, 0.05);
  border-radius: 18px 18px 0 0;
}

.el-main .el-card__body {
  color: #e8e8e8;
}

/* 添加更多动画效果 */

/* 头部微光效果 */
@keyframes headerShimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

/* 卡片悬停旋转效果 */
.el-main .el-card:hover {
  transform: translateY(-5px) rotateX(5deg) scale(1.02);
}

/* 加载动画 */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* 渐变动画增强 */
@keyframes gradientBackground {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* 微浮动效果 */
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

/* Logo浮动效果 */
.logo-img {
  animation: float 6s ease-in-out infinite;
}

/* 按钮点击效果 */
.el-button:active {
  transform: scale(0.95);
}

/* 菜单项进入动画 */
.el-menu-vertical .el-menu-item,
.el-menu-vertical .el-sub-menu__title {
  animation: fadeInUp 0.6s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 内容区域加载动画 */
.el-main {
  animation: fadeIn 1s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
