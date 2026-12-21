<template>
	<view class="page-container">
		<!-- 顶部吸顶 -->
		<view class="sticky-header">
			<view class="header">
				<text class="title">商务常用场景</text>
				<text class="subtitle">查找不同商务场景常用表达</text>
			</view>
		</view>

		<!-- 场景列表 -->
		<view class="content-box">
			<view class="scene-list" v-if="scenes.length > 0">
				<view v-for="scene in scenes" :key="scene.id" class="scene-item" @click="goToDetail(scene)">
					<view class="scene-main">
						<text class="scene-icon">{{ scene.icon }}</text>
						<view class="scene-info">
							<text class="scene-title">{{ scene.title }}</text>
							<text class="scene-desc">{{ scene.description }}</text>
						</view>
					</view>
					<view class="scene-arrow">›</view>
				</view>
			</view>

			<view class="empty-state" v-if="!scenes.length && !isLoading">
				<text>—— 暂无场景 ——</text>
			</view>

			<view class="loading-state" v-if="isLoading">
				<text>加载中...</text>
			</view>
		</view>

		<!-- 底部占位 -->
		<view class="bottom-space"></view>
	</view>
</template>

<script>
	import { defaultScenes } from '../../data/default-scenes.js'
	export default {
		data() {
			return {
				scenes: [],
				isLoading: false
			}
		},
		onLoad() {
			// 静态数据直接加载
			this.scenes = defaultScenes
		},
		methods: {
			goToDetail(scene) {
				uni.navigateTo({
					url: `/pages/scene/detail?id=${scene.id}&title=${scene.title}`
				})
			}
		}
	}
</script>

<style lang="scss">
	page {
		background-color: #f7f8fa;
	}
	.page-container {
		background-color: #f7f8fa;
		min-height: 100vh;
	}

	/* 吸顶头部 */
	.sticky-header {
		position: sticky;
		top: 0;
		left: 0;
		right: 0;
		background: #f7f8fa;
		padding: calc(var(--status-bar-height) + 20rpx) 20rpx 20rpx;
		z-index: 10;
	}
	.header {
		.title {
			font-size: 38rpx;
			font-weight: 600;
			color: #2c3e50;
			display: block;
		}
		.subtitle {
			font-size: 24rpx;
			color: #95a5a6;
			margin-top: 6rpx;
			display: block;
		}
	}

	/* 内容区域 */
	.content-box {
		padding: 0 20rpx 40rpx;
	}
	.scene-list {
		margin-top: 10rpx;
	}
	.scene-item {
		@extend .clickable-card;
		background: #fff;
		border-radius: 16rpx;
		padding: 28rpx;
		margin-bottom: 16rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;

		.scene-main {
			display: flex;
			align-items: center;
			gap: 20rpx;
			flex: 1;
			.scene-icon {
				font-size: 48rpx;
				width: 80rpx;
				height: 80rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				background: #fff;
				border-radius: 50%;
				box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
				flex-shrink: 0;
			}
			.scene-info {
				flex: 1;
				.scene-title {
					display: block;
					font-size: 30rpx;
					font-weight: 600;
					color: #2c3e50;
					margin-bottom: 6rpx;
				}
				.scene-desc {
					display: block;
					font-size: 26rpx;
					color: #7f8c8d;
				}
			}
		}
		.scene-arrow {
			font-size: 40rpx;
			color: #ccc;
			flex-shrink: 0;
		}
	}

	/* 状态样式 */
	.empty-state, .loading-state {
		text-align: center;
		padding: 40rpx 0;
		font-size: 26rpx;
		color: #999;
	}

	.bottom-space {
		height: calc(40rpx + env(safe-area-inset-bottom));
	}

	/* 可点击卡片公共样式 */
	.clickable-card {
		background: #fff;
		border-radius: 16rpx;
		transition: transform 0.2s;
		box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
		&:active { transform: scale(0.98); }
	}
</style>
