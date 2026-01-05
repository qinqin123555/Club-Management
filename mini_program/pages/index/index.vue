<template>
	<view class="content">
		<image class="logo" src="/static/logo.png"></image>
		<view class="text-area">
			<text class="title">{{title}}</text>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				title: 'Hello'
			}
		},
		onLoad() {

		},
		methods: {

		}
	}
</script>

<style>
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		background: linear-gradient(135deg, #8a2be2 0%, #9370db 50%, #f0e6fa 100%);
	}

	.logo {
		height: 220rpx;
		width: 220rpx;
		margin-top: 200rpx;
		margin-left: auto;
		margin-right: auto;
		margin-bottom: 60rpx;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 8px 24px rgba(138, 43, 226, 0.3);
	}

	.text-area {
		display: flex;
		justify-content: center;
		padding: 20rpx 40rpx;
		background: rgba(255, 255, 255, 0.2);
		border-radius: 16px;
		backdrop-filter: blur(10px);
	}

	.title {
		font-size: 40rpx;
		color: #fff;
		font-weight: 700;
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
	}
</style>
