<script>
	export default {
		onLaunch: function() {
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
	page {
		background-color: #f5f0ff;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
		color: #330066;
	}

	/* 按钮样式 - 渐变背景和更大的圆角 */
	button {
		background: linear-gradient(135deg, #6a0dad 0%, #8a2be2 100%) !important;
		color: white !important;
		border-radius: 20px !important;
		border: none !important;
		box-shadow: 0 6px 20px rgba(106, 13, 173, 0.25) !important;
		font-weight: 600 !important;
		transition: all 0.3s ease !important;
	}

	button:hover {
		background: linear-gradient(135deg, #8a2be2 0%, #9370db 100%) !important;
		box-shadow: 0 8px 24px rgba(106, 13, 173, 0.3) !important;
	}

	button:active {
		transform: scale(0.96) !important;
		box-shadow: 0 4px 16px rgba(106, 13, 173, 0.2) !important;
	}

	/* 输入框样式 - 更明显的边框和焦点效果 */
	input, textarea {
		border: 2px solid #cbb2ff !important;
		border-radius: 16px !important;
		background-color: white !important;
		padding: 20rpx 24rpx !important;
		transition: all 0.3s ease !important;
	}

	input:focus, textarea:focus {
		border-color: #6a0dad !important;
		box-shadow: 0 0 0 4rpx rgba(106, 13, 173, 0.2) !important;
		transform: translateY(-1px) !important;
	}

	/* 卡片样式 - 更大的圆角和更明显的阴影 */
	.card {
		background-color: white;
		border-radius: 20px;
		padding: 24rpx;
		margin: 20rpx;
		box-shadow: 0 8px 32px rgba(106, 13, 173, 0.15);
		transition: all 0.3s ease;
		border: 1px solid #f0e6fa;
	}

	.card:active {
		transform: scale(0.98);
		box-shadow: 0 4px 16px rgba(106, 13, 173, 0.1);
	}

	/* 标题样式 - 更明显的层次感 */
	.title {
		color: #330066;
		font-size: 40rpx;
		font-weight: 700;
		margin-bottom: 20rpx;
		line-height: 1.4;
	}

	.subtitle {
		color: #6a5acd;
		font-size: 32rpx;
		font-weight: 600;
		margin-bottom: 16rpx;
	}

	/* 列表项样式 - 更现代化的设计 */
	.list-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24rpx;
		margin: 12rpx 0;
		background-color: white;
		border-radius: 16px;
		box-shadow: 0 2px 8px rgba(106, 13, 173, 0.08);
		border-left: 4px solid #6a0dad;
	}

	/* 分隔线样式 - 更柔和的颜色 */
	.divider {
		height: 2px;
		background: linear-gradient(90deg, transparent, #cbb2ff, transparent);
		margin: 32rpx 0;
	}

	/* 页面容器 */
	.container {
		padding: 20rpx;
		min-height: 100vh;
	}

	/* 加载动画 */
	.loading {
		text-align: center;
		padding: 60rpx 0;
		color: #6a5acd;
		font-size: 32rpx;
	}
</style>
