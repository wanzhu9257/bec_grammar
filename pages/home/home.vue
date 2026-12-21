<template>
	<view class="page-container">
		<!-- 顶部吸顶标题 -->
		<view class="sticky-header">
			<view class="header">
				<text class="title">BEC语感练习能手</text>
				<text class="subtitle">分级学习语法 · 智能辅助校验</text>
			</view>
		</view>

		<!-- 今日任务卡片 -->
		<view class="daily-card" :class="{ completed: dailyTaskCompleted }" @click="goToDailyTask" v-if="dailyTask">
			<view class="daily-header">
				<text class="daily-title">今日任务</text>
				<text class="continue-days" v-if="continueDays > 0">🔥 {{ continueDays }} 天连续打卡</text>
			</view>
			<text class="daily-content">{{ dailyTask.content }}</text>
			<view class="daily-status">
				<text v-if="dailyTaskCompleted">✓ 已完成</text>
				<text v-else>去完成 →</text>
			</view>
		</view>

		<!-- 推荐语法 -->
		<view class="section">
			<view class="section-title">
				<text>推荐语法</text>
				<text class="view-more" @click="goToGrammarList">查看全部 →</text>
			</view>
			<view class="rule-list">
				<view v-for="rule in recommendRules" :key="rule.id" class="rule-item" @click="goToDetail(rule)">
					<view class="rule-info">
						<view class="rule-header">
							<text class="rule-title">{{ rule.title }}</text>
							<text class="level-tag" :class="rule.level">{{ getLevelLabel(rule.level) }}</text>
						</view>
						<text class="rule-desc">{{ rule.description }}</text>
					</view>
					<view class="rule-arrow">›</view>
				</view>
			</view>
		</view>

		<!-- 商务常用场景入口 -->
		<!-- <view class="scene-entry-card" @click="goSceneList">
			<view class="entry-content">
				<view class="entry-main">
					<text class="entry-icon">💼</text>
					<view class="entry-text">
						<text class="entry-title">商务常用场景</text>
						<text class="entry-desc">不同商务情景常用表达汇总</text>
					</view>
				</view>
				<view class="entry-arrow">查看 →</view>
			</view>
		</view> -->

		<!-- 底部占位 -->
		<view class="bottom-space"></view>
	</view>
</template>

<script>
	import { defaultDailyTasks } from '../../data/default-tasks.js'
 	export default {
 		data() {
 			return {
 				// 今日任务
 				dailyTask: null,
 				dailyTaskCompleted: false,
 				continueDays: 0,
 				isLoading: false,
 				cacheExpireDays: 7,
 				// 首页只展示少量推荐语法
 				recommendRules: []
 			}
 		},
 		onLoad() {
 			this.fetchDailyTask();
 			// 先尝试从缓存加载推荐
 			if (this.loadRecommendFromCache()) {
 				// 缓存命中，后台静默更新
 				this.loadRecommendRulesFromCloud();
 				return;
 			}
 			// 缓存没命中，直接加载
 			this.loadRecommendRulesFromCloud();
 		},
		onShow() {
			this.checkTaskCompleted();
		},
		onShareAppMessage() {
		  return {
		    title: 'BEC语感练习能手 - 分级学习语法 · AI智能辅助练习',
		    path: '/pages/home/home'
		  }
		},
		onShareTimeline() {
		  return {
		    title: 'BEC语感练习能手 - 分级学习语法 · AI智能辅助练习',
		    query: ''
		  }
		},
 		methods: {
 			// 判断缓存是否过期
 			isCacheExpired(timestamp) {
 				const now = Date.now();
 				const expireMs = this.cacheExpireDays * 24 * 60 * 60 * 1000;
 				return (now - timestamp) > expireMs;
 			},
 			// 从缓存加载推荐
 			loadRecommendFromCache() {
 				try {
 					const cacheStr = wx.getStorageSync('bec_home_recommend_rules');
 					if (!cacheStr) return false;
 					const cache = JSON.parse(cacheStr);
 					if (!cache || !cache.rules || !cache.timestamp) return false;
 					if (this.isCacheExpired(cache.timestamp)) return false;
 					// 缓存命中
 					this.recommendRules = cache.rules;
 					return true;
 				} catch (err) {
 					console.error('读取推荐语法缓存失败', err);
 					return false;
 				}
 			},
 			// 云端加载推荐数据
 			loadRecommendRulesFromCloud() {
 				if (this.isLoading) return
 				this.isLoading = true
 			
 				const db = wx.cloud.database()
 				db.collection('bec_grammar')
 					.field({ id: true, title: true, description: true, level: true })
 					.where({
 					  isRecommend: 1
 					})
 					.orderBy('id','asc')
 					.limit(5)
 					.get()
 					.then(res => {
 						this.recommendRules = res.data
 						// 保存缓存
 						try {
 							wx.setStorageSync('bec_home_recommend_rules', JSON.stringify({
 								rules: res.data,
 								timestamp: Date.now()
 							}));
 						} catch (e) {}
 						this.isLoading = false
 					})
 					.catch(err => {
 						this.isLoading = false
 					})
 			},

			// 跳转语法详情
			goToDetail(rule) {
				uni.navigateTo({
					url: `/pages/grammar/detail?ruleId=${rule.id}`
				})
			},
 			// 跳转全部语法列表页
 			goToGrammarList() {
 				uni.navigateTo({
 					url: '/pages/grammar/list'
 				})
 			},
 			// 跳转商务场景列表
 			goSceneList() {
 				uni.navigateTo({
 					url: '/pages/scene/list'
 				})
 			},
 			// 跳转每日任务
			goToDailyTask() {
				if (this.dailyTaskCompleted) return
				// 缓存参数，因为switchTab不能带参数
				// try {
				// 	wx.setStorageSync('bec_lab_redirect_params', {
				// 		taskId: this.dailyTask._id,
				// 		taskContent: this.dailyTask.content
				// 	})
				// } catch (e) {}
				
				// 普通页面直接跳转 + 传参，不需要缓存
				uni.navigateTo({
					url: `/pages/lab/analysis?taskId=${this.dailyTask._id}&taskContent=${encodeURIComponent(this.dailyTask.content)}`
				})
			},
			// 难度标签
			getLevelLabel(level) {
				const map = { basic: '初级', intermediate: '中级', advanced: '高级' }
				return map[level] || '初级'
			},

			fetchDailyTask() {
				this.dailyTask = this.pickUnfinishedTask()
				return;
				const db = wx.cloud.database()
				const today = new Date()
				today.setHours(0, 0, 0, 0)
				db.collection('daily_tasks')
					.where({ publishDate: db.command.lte(today.getTime()) })
					.orderBy('publishDate', 'desc')
					.limit(1)
					.get()
					.then(res => {
						if (res.data.length > 0) {
							this.dailyTask = res.data[0]
						} else {
							// 云端无任务，使用本地默认列表挑选未完成
							this.dailyTask = this.pickUnfinishedTask()
						}
					})
					.catch(() => {
						// 云端获取失败，使用本地默认列表挑选未完成
						this.dailyTask = this.pickUnfinishedTask()
					})
			},
			// 从本地默认列表挑选一个未完成的任务
			pickUnfinishedTask() {
				try {
					const todayKey = this.getDateKey(new Date())
					let cache = {};
					const cacheStr = wx.getStorageSync('bec_daily_current_task')
					if (cacheStr) {
						cache = JSON.parse(cacheStr);
					}
					
					// 如果今天已经选过了，直接返回缓存的任务
					if (cache[todayKey] && cache[todayKey]._id) {
						return cache[todayKey]
					}
					
					let tasksCache = {};
					const tasksCacheStr = wx.getStorageSync('bec_daily_tasks');
					if (tasksCacheStr) {
						tasksCache = JSON.parse(tasksCacheStr);
					}
					// 筛选出未完成的任务
					const unfinishedTasks = defaultDailyTasks.filter(task => 
						!tasksCache[task._id]?.completed
					)
					let selectedTask
					
					// 如果都完成了，重置所有任务，重新选
					if (unfinishedTasks.length === 0) {
						// 随机选一个
						const randomIndex = Math.floor(Math.random() * defaultDailyTasks.length)
						selectedTask = defaultDailyTasks[randomIndex]
					} else {
						// 从未完成中随机选一个
						const randomIndex = Math.floor(Math.random() * unfinishedTasks.length)
						selectedTask = unfinishedTasks[randomIndex]
					}
					
					// 缓存今天选中的任务，保证一天内不变
					cache[todayKey] = selectedTask
					wx.setStorageSync('bec_daily_current_task', cache)
					return selectedTask
				} catch (e) {
					// 出错兜底，返回第一条
					return defaultDailyTasks[0]
				}
			},
			checkTaskCompleted() {
				try {
					let tasksCache = {};
					const tasksCacheStr = wx.getStorageSync('bec_daily_tasks');
					if (tasksCacheStr) {
						tasksCache = JSON.parse(tasksCacheStr);
					}
					this.dailyTaskCompleted = !!(tasksCache[this.dailyTask._id]?.completed)
					this.updateContinueDays()
				} catch (e) {}
			},
			updateContinueDays() {
				try {
					let tasksCache = {};
					const tasksCacheStr = wx.getStorageSync('bec_daily_tasks');
					if (tasksCacheStr) {
						tasksCache = JSON.parse(tasksCacheStr);
					}
					this.continueDays = this.calculateContinueDays(tasksCache)
				} catch (e) {
					this.continueDays = 0
				}
			},
			calculateContinueDays(tasksCache) {
				let days = 0
				const today = new Date()
				today.setHours(0, 0, 0, 0)
				let current = today.getTime()
				while (true) {
					const key = this.getDateKey(new Date(current))
					if (tasksCache[key]?.completed) {
						days++
						current -= 24 * 60 * 60 * 1000
					} else break
				}
				return days
			},
			getDateKey(date) {
				return `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`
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
	padding-bottom: 40rpx;
}

/* 可点击卡片公共样式 */
.clickable-card {
	background: #fff;
	border-radius: 16rpx;
	transition: transform 0.2s;
	box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
	&:active { transform: scale(0.98); }
}

	/* 吸顶标题 */
	.sticky-header {
		position: sticky;
		top: 0;
		background: #f7f8fa;
		padding: 20rpx;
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

	/* 今日任务卡片 */
	.daily-card {
		@extend .clickable-card;
		margin: 0 20rpx 24rpx;
		background: linear-gradient(135deg, #fff 0%, #f0f7ff 100%);
		border-radius: 20rpx;
		padding: 28rpx;
		box-shadow: 0 4rpx 12rpx rgba(52, 152, 219, 0.1);
		border: 2rpx solid #eaf5ff;
		&.completed {
			opacity: 0.6;
			filter: grayscale(30%);
		}
	}
	.daily-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 16rpx;
	}
	.daily-title {
		font-size: 28rpx;
		font-weight: 600;
		color: #2c3e50;
	}
	.continue-days {
		font-size: 24rpx;
		color: #ff9500;
	}
	.daily-content {
		font-size: 26rpx;
		color: #34495e;
		line-height: 1.6;
		margin-bottom: 16rpx;
	}
	.daily-status {
		text-align: right;
		font-size: 26rpx;
		color: #3498db;
	}



	/* 推荐语法 */
	.section {
		padding: 0 20rpx;
	}
	.section-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #2c3e50;
		margin-bottom: 20rpx;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	.view-more {
		font-size: 26rpx;
		font-weight: normal;
		color: #3498db;
	}
	.rule-item {
		@extend .clickable-card;
		padding: 28rpx;
		margin-bottom: 16rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.rule-info { flex:1; }
 	.rule-header {
 		display: flex;
 		align-items: flex-start;
 		gap: 12rpx;
 		margin-bottom: 8rpx;
 	}
 	.rule-title {
 		flex: 1;
 		min-width: 0;
 		word-break: break-word;
 		font-size: 30rpx;
 		font-weight: 600;
 		color: #2c3e50;
 		line-height: 1.4;
 	}
	.level-tag {
		font-size: 20rpx;
		padding: 4rpx 12rpx;
		border-radius: 12rpx;
		color: #fff;
		&.basic { background: #2ec770; }
		&.intermediate { background: #3498db; }
		&.advanced { background: #ff9500; }
	}
	.rule-desc {
		font-size: 26rpx;
		color: #7f8c8d;
		line-height: 1.5;
	}
	.rule-arrow {
		font-size: 40rpx;
		color: #ccc;
	}

 	/* 商务场景入口 */
 	.scene-entry-card {
 		margin: 0 20rpx 24rpx;
 		@extend .clickable-card;
 		background: linear-gradient(135deg, #fff8e1 0%, #ffffff 100%);
 		border-radius: 16rpx;
 		padding: 28rpx;
 		border: 2rpx solid #ffe8cc;
 		.entry-content {
 			display: flex;
 			align-items: center;
 			justify-content: space-between;
 			.entry-main {
 				display: flex;
 				align-items: center;
 				gap: 20rpx;
 				.entry-icon {
 					font-size: 44rpx;
 				}
 				.entry-text {
 					.entry-title {
 						display: block;
 						font-size: 30rpx;
 						font-weight: 600;
 						color: #2c3e50;
 						margin-bottom: 4rpx;
 					}
 					.entry-desc {
 						font-size: 24rpx;
 						color: #7f8c8d;
 					}
 				}
 			}
 			.entry-arrow {
 				font-size: 26rpx;
 				color: #f39c12;
 				font-weight: bold;
 			}
 		}
	}
 	.bottom-space {
 		height: calc(40rpx + env(safe-area-inset-bottom));
 	}
</style>