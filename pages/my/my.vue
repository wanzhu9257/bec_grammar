<template>
	<view class="my-page">
 		<!-- 我的收藏 -->
 		<view class="section">
 			<view class="section-title">📚 我的收藏</view>
 			<view class="collection-list" v-if="collectedRules.length > 0">
 				<view v-for="rule in collectedRules" :key="rule.id" class="collection-item" @click="goToDetail(rule)">
 					<text class="rule-title">{{ rule.title }}</text>
 					<text class="level-badge" :class="rule.level">{{ getLevelLabel(rule.level) }}</text>
 				</view>
 			</view>
 			<view class="empty-tip" v-else>
 				<text>还没有收藏任何语法哦</text>
 			</view>
 		</view>

		<!-- 学习进度 -->
		<view class="section">
			<view class="section-title">📊 学习进度</view>
			<view class="progress-item">
				<view class="progress-header">
					<text class="progress-label">总体进度</text>
					<text class="progress-text">{{ learnedCount }} / {{ totalCount }}</text>
				</view>
				<view class="progress-bar">
					<view class="progress-fill" :style="{width: progressPercent + '%'}"></view>
				</view>
			</view>

 			<view class="progress-item" v-for="level in levelsProgress" :key="level.value">
 				<view class="progress-header">
 					<text class="progress-label">{{ level.label }}</text>
 					<text class="progress-text">{{ level.learned }} / {{ level.total }}</text>
 				</view>
 				<view class="progress-bar">
 					<view class="progress-fill" :style="{width: level.percent + '%'}" :class="level.value"></view>
 				</view>
 			</view>
		</view>

		<!-- 每日任务统计 -->
		<view class="section">
			<view class="section-title">🎯 每日任务</view>
			<view class="stats-item">
				<text class="stats-label">累计完成</text>
				<text class="stats-value">{{ totalCompletedTasks }} 个</text>
			</view>
			<view class="stats-item">
				<text class="stats-label">连续打卡</text>
				<text class="stats-value">{{ continueDays }} 天</text>
			</view>
		</view>

		<!-- 入口 -->
		<view class="section">
			<view class="entrance-card" @click="goToLab">
				<text class="entrance-title">✨ 进入语感实验室</text>
				<text class="entrance-desc">帮你校验商务表达</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { difficultyLevels } from '../../data/grammar-data.js'

 	export default {
 		data() {
 			return {
 				difficultyLevels: difficultyLevels,
 				collectedRules: [],
 				learnedRuleIds: [],
 				totalCount: 0,
 				learnedCount: 0,
 				totalCompletedTasks: 0,
 				continueDays: 0,
 				allRules: []
 			}
 		},
 		computed: {
 			progressPercent() {
 				if (this.totalCount === 0) return 0
 				return (this.learnedCount / this.totalCount) * 100
 			},
 			// 计算各难度统计
 			levelsProgress() {
 				return this.difficultyLevels.map(level => {
 					const total = this.allRules.filter(r => r.level === level.value).length
 					const learned = this.allRules.filter(r => 
 						r.level === level.value && this.learnedRuleIds.includes(r.id)
 					).length
 					return {
 						...level,
 						total,
 						learned,
 						percent: total === 0 ? 0 : (learned / total) * 100
 					}
 				})
 			}
 		},
 		onShow() {
 			this.loadData()
 		},
 		methods: {
 			loadData() {
 				// 先加载全量规则（从缓存或云端），再加载进度和统计
 				this.loadCollectedRules().then(() => {
 					// 加载学习进度
 					this.loadLearnedProgress()
 					// 加载每日任务统计
 					this.loadTaskStats()
 				})
 			},
 			// 加载收藏的规则，返回Promise保证执行顺序
 			loadCollectedRules() {
 				return new Promise(resolve => {
 					try {
 						// 先尝试从缓存拿全部规则
 						const cacheStr = wx.getStorageSync('bec_grammar_all_rules')
 						if (cacheStr) {
 							const cache = JSON.parse(cacheStr)
 							this.allRules = cache.rules || []
 							this.totalCount = this.allRules.length;
 						}

 					let  collectedIds = [];
 					let data = wx.getStorageSync('bec_collected_rules');
 					if (data) {
 						collectedIds = JSON.parse(data);
 					}
 					
					// 过滤出收藏的规则
					if (this.allRules && this.allRules.length) {
						this.collectedRules = this.allRules.filter(rule =>
							collectedIds.includes(rule.id)
						)
					} else {
						this.collectedRules = []
					}
					
					// 如果还没有全量规则缓存，从云端分页加载（微信云数据库get一次最多20条）
					if (!this.allRules || !this.allRules.length) {
						const db = wx.cloud.database()
						db.collection('bec_grammar').count().then(countRes => {
							const total = countRes.total
							const pageSize = 20
							const totalPages = Math.ceil(total / pageSize)
							this.allRules = []
							let currentPage = 0

							const fetchNextPage = () => {
								if (currentPage >= totalPages) {
									// 全部加载完成
									this.totalCount = this.allRules.length
									// 保存到缓存
									try {
										wx.setStorageSync('bec_grammar_all_rules', JSON.stringify({
											rules: this.allRules,
											timestamp: Date.now()
										}))
									} catch (e) {}
									// 过滤出收藏的规则
									this.collectedRules = this.allRules.filter(rule =>
										collectedIds.includes(rule.id)
									)
									resolve()
									return
								}

								db.collection('bec_grammar')
									.field({ id: true, title: true, description: true, level: true })
									.skip(currentPage * pageSize)
									.limit(pageSize)
									.get()
									.then(res => {
										this.allRules = this.allRules.concat(res.data)
										currentPage++
										setTimeout(fetchNextPage, 100)
									})
									.catch(err => {
										console.error('加载全量规则失败', err)
										this.totalCount = this.allRules.length
										this.collectedRules = []
										resolve()
									})
							}
							fetchNextPage()
						})
						return
					}
					
					resolve()
				} catch (err) {
 						console.error('加载收藏失败', err)
 						this.collectedRules = []
 						resolve()
 					}
 				})
 			},
			// 加载学习进度
			loadLearnedProgress() {
				try {
					let learnedIds = [];
					let data = wx.getStorageSync('bec_learned_rules');
					if (data) {
						learnedIds = JSON.parse(data);
					}
					this.learnedRuleIds = learnedIds
					this.learnedCount = learnedIds.length
				} catch (err) {
					console.error('加载进度失败', err)
				}
			},
			// 加载每日任务统计
			loadTaskStats() {
				try {
					let tasksCache = {};
					let cacheStr = wx.getStorageSync('bec_daily_tasks');
					if (cacheStr) {
						tasksCache = JSON.parse(cacheStr);
					}
					let completed = 0
					Object.keys(tasksCache).forEach(id => {
						if (tasksCache[id].completed) completed++
					})
					this.totalCompletedTasks = completed
					this.continueDays = this.calculateContinueDays(tasksCache)
				} catch (err) {
					console.error('加载任务统计失败', err)
				}
			},
			// 计算连续打卡天数
			calculateContinueDays(tasksCache) {
				let days = 0
				const today = new Date()
				today.setHours(0, 0, 0, 0)
				let currentDate = today.getTime()

				// 从今天往前找
				while (true) {
					const dateKey = this.getDateKey(new Date(currentDate))
					if (tasksCache[dateKey] && tasksCache[dateKey].completed) {
						days++
						currentDate -= 24 * 60 * 60 * 1000
					} else {
						break
					}
				}

				return days
			},
			getDateKey(date) {
				return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
 			},
 			computed: {
 				progressPercent() {
 					if (this.totalCount === 0) return 0
 					return (this.learnedCount / this.totalCount) * 100
 				}
 			},
			// 跳转详情
			goToDetail(rule) {
				uni.navigateTo({
					url: `/pages/grammar/detail?ruleId=${rule.id}`
				})
			},
			// 跳转语感练习
			goToLab() {
				uni.switchTab({
					url: '/pages/lab/analysis'
				})
			},
			getLevelLabel(level) {
				const map = {
					basic: '初级',
					intermediate: '中级',
					advanced: '高级'
				}
				return map[level] || '初级'
			}
		}
	}
</script>

<style lang="scss" scoped>
 .my-page {
 	min-height: 100vh;
 	background-color: #f5f5f5;
 	padding: calc(var(--status-bar-height) + 20rpx) 20rpx calc(20rpx + env(safe-area-inset-bottom));
 	box-sizing: border-box;
 }

.section {
	background-color: #fff;
	border-radius: 16rpx;
	padding: 30rpx;
	margin-bottom: 20rpx;
	box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.05);
}

.section-title {
	font-size: 32rpx;
	font-weight: 600;
	color: #2c3e50;
	margin-bottom: 20rpx;
}

.collection-list {
	.collection-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx 0;
		border-bottom: 1rpx solid #f0f0f0;

		&:last-child {
			border-bottom: none;
		}

		.rule-title {
			font-size: 30rpx;
			color: #2c3e50;
			flex: 1;
		}

		.level-badge {
			font-size: 22rpx;
			padding: 4rpx 12rpx;
			border-radius: 8rpx;
			color: white;
			white-space: nowrap;

			&.basic {
				background-color: #2ecc71;
			}
			&.intermediate {
				background-color: #3498db;
			}
			&.advanced {
				background-color: #e67e22;
			}
		}
	}
}

.empty-tip {
	text-align: center;
	padding: 40rpx 0;
	color: #999;
	font-size: 28rpx;
}

.progress-item {
	margin-bottom: 20rpx;

	&:last-child {
		margin-bottom: 0;
	}

	.progress-header {
		display: flex;
		justify-content: space-between;
		margin-bottom: 10rpx;

		.progress-label {
			font-size: 28rpx;
			color: #2c3e50;
		}

		.progress-text {
			font-size: 26rpx;
			color: #7f8c8d;
		}
	}

	.progress-bar {
		width: 100%;
		height: 16rpx;
		background-color: #f0f0f0;
		border-radius: 8rpx;
		overflow: hidden;

		.progress-fill {
			height: 100%;
			background-color: #3498db;
			border-radius: 8rpx;
			transition: width 0.3s;

			&.basic {
				background-color: #2ecc71;
			}
			&.intermediate {
				background-color: #3498db;
			}
			&.advanced {
				background-color: #e67e22;
			}
		}
	}
}

.stats-item {
	display: flex;
	justify-content: space-between;
	padding: 10rpx 0;

	.stats-label {
		font-size: 28rpx;
		color: #2c3e50;
	}

	.stats-value {
		font-size: 28rpx;
		color: #3498db;
		font-weight: 600;
	}
}

.entrance-card {
	background: linear-gradient(135deg, #f0f7ff 0%, #ffffff 100%);
	border: 2rpx solid #d6eaff;
	border-radius: 16rpx;
	padding: 30rpx;
	text-align: center;

	.entrance-title {
		display: block;
		font-size: 32rpx;
		font-weight: 600;
		color: #2c3e50;
		margin-bottom: 8rpx;
	}

	.entrance-desc {
		font-size: 26rpx;
		color: #7f8c8d;
	}
}
</style>
