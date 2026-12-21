<template>
	<view class="page-container">
		<!-- 顶部吸顶搜索 + 筛选 -->
		<view class="sticky-header">
			<view class="search-box">
				<input type="text" v-model="searchKeyword" placeholder="搜索语法规则..." class="search-input"
					@confirm="onSearchConfirm" />
				<view class="search-icon" v-if="!searchKeyword" @click="onSearchConfirm">🔍</view>
				<view class="clear-icon" v-else @click="clearSearch">✕</view>
			</view>

			<view class="category-section">
				<text class="section-title">难度等级</text>
				<view class="level-list">
					<view v-for="level in difficultyLevels" :key="level.value" class="level-item"
						:class="{ active: selectedLevel === level.value }" @click="selectLevel(level.value)">
						{{ level.label }}
					</view>
				</view>
			</view>
		</view>

		<!-- 语法列表 -->
		<view class="content-box">
			<view class="rule-list" v-if="rules.length > 0">
 			<view v-for="rule in rules" :key="rule.id" class="rule-item" @click="goToDetail(rule)">
 				<view class="rule-info">
 					<view class="rule-header">
 						<text class="rule-title">{{ rule.title }}</text>
 						<text class="level-tag" :class="rule.level">{{ getLevelLabel(rule.level) }}</text>
 						<text class="learned-tag" v-if="isLearned(rule.id)">✓</text>
 					</view>
 					<text class="rule-desc">{{ rule.description }}</text>
 				</view>
 				<view class="rule-arrow">›</view>
 			</view>
			</view>

			<view class="empty-state" v-if="rules.length == 0 && !isLoading">
				<text>—— 暂无相关记录 ——</text>
			</view>

			<view class="loading-state" v-if="isLoading">
				<text>加载中...</text>
			</view>
			
			<view class="no-more-state" v-if="noMore && rules.length > 0">
				<text>—— 已加载全部 —— </text>
			</view>
		</view>
	</view>
</template>

<script>
	import { difficultyLevels } from '../../data/grammar-data.js'
	export default {
		data() {
			return {
				allRules: [],
				rules: [],
				currentPage: 1,
				pageSize: 10,
				isLoading: false,
				searchKeyword: '',
				selectedLevel: null,
				difficultyLevels: difficultyLevels,
				total: 0,
				noMore: false,
 				cacheExpireDays: 7,
 				allRulesLoaded: false,
 				needReFilter: false,
 				learnedRuleIds: []
 			}
 		},
 		onLoad() {
 			// 读取已学习ids
 			//this.loadLearnedIds()
 			if (this.loadFromCache()) {
 				this.applyFilter()
 				this.checkUpdateInBackground()
 			} else {
 				this.loadAllRulesFromCloud()
 			}
 		},
 		onShow() {
 			// 每次显示重新读取已学习ids，保证打开详情返回后状态更新
 			this.loadLearnedIds()
 		},
 		// 读取已学习ids
 		loadLearnedIds() {
 			try {
 				const learnedIds = wx.getStorageSync('bec_learned_rules') || []
 				this.learnedRuleIds = Array.isArray(learnedIds) ? learnedIds : []
 			} catch (e) {
 				this.learnedRuleIds = []
 			}
 		},
		onPullDownRefresh() {
			this.loadAllRulesFromCloud(true)
		},
		onReachBottom() {
			if (this.isLoading || this.noMore || !this.allRulesLoaded) return
			this.currentPage++
			this.loadMore()
		},
		methods: {
			// 缓存加载
			loadFromCache() {
				try {
					const cacheStr = wx.getStorageSync('bec_grammar_all_rules')
					if (!cacheStr) return false
					const cache = JSON.parse(cacheStr)
					if (!cache || !cache.rules || !cache.timestamp) return false
					if (this.isCacheExpired(cache.timestamp)) return false
					
					this.allRules = cache.rules
					this.allRulesLoaded = true
					this.total = this.allRules.length
					return true
				} catch (err) {
					console.error('缓存读取失败', err)
					return false
				}
			},
			isCacheExpired(timestamp) {
				const now = Date.now()
				const expireMs = this.cacheExpireDays * 24 * 60 * 60 * 1000
				return (now - timestamp) > expireMs
			},
			saveToCache() {
				try {
					wx.setStorageSync('bec_grammar_all_rules', JSON.stringify({
						rules: this.allRules,
						timestamp: Date.now()
					}))
				} catch (err) {}
			},
			
			// 后台检查更新
			checkUpdateInBackground() {
				const db = wx.cloud.database()
				db.collection('bec_grammar').count().then(res => {
					if (res.total !== this.allRules.length) {
						this.loadAllRulesFromCloud(false)
					}
				})
			},
			
			// 云端加载全量数据
			loadAllRulesFromCloud(isRefresh) {
				if (this.isLoading) return
				this.isLoading = true

				const db = wx.cloud.database()
				db.collection('bec_grammar').count().then(countRes => {
					const total = countRes.total
					const pageSize = 20
					const totalPages = Math.ceil(total / pageSize)
					this.allRules = []
					let currentPage = 0
					this.allRulesLoaded = false

					const fetchNextPage = () => {
						if (currentPage >= totalPages) {
							this.allRulesLoaded = true
							this.saveToCache()
							this.needReFilter ? this.applyFilter() : this.resetAndFilter()
							this.isLoading = false
							if (isRefresh) {
								uni.stopPullDownRefresh()
								uni.showToast({ title: '更新成功', icon: 'success' })
							}
							return
						}

						db.collection('bec_grammar')
							.field({ id: true, title: true, description: true, level: true })
							.skip(currentPage * pageSize)
							.limit(pageSize)
							.get()
							.then(res => {
								this.allRules = this.allRules.concat(res.data)
								this.applyFilter()
								currentPage++
								setTimeout(fetchNextPage, 100)
							})
							.catch(err => {
								this.isLoading = false
								if (isRefresh) uni.stopPullDownRefresh()
							})
					}
					fetchNextPage()
				})
			},
			
			// 筛选逻辑
			applyFilter() {
				let filtered = [...this.allRules]
				if (this.selectedLevel) filtered = filtered.filter(i => i.level === this.selectedLevel)
				if (this.searchKeyword.trim()) {
					const k = this.searchKeyword.trim().toLowerCase()
					filtered = filtered.filter(i => 
						(i.title || '').toLowerCase().includes(k) || 
						(i.description || '').toLowerCase().includes(k)
					)
				}

				this.total = filtered.length
				this.currentPage = 1
				this.noMore = false
				this.loadFirstPage(filtered)
				this.needReFilter = !this.allRulesLoaded
				uni.pageScrollTo({ scrollTop: 0, duration: 0 })
			},
			loadFirstPage(filtered) {
				this.rules = filtered.slice(0, this.pageSize)
				this.checkNoMore(filtered.length)
				this.isLoading = false
			},
			loadMore() {
				this.isLoading = true
				setTimeout(() => {
					const filtered = this.getCurrentFiltered()
					this.rules = filtered.slice(0, this.currentPage * this.pageSize)
					this.checkNoMore(filtered.length)
					this.isLoading = false
				}, 300)
			},
			getCurrentFiltered() {
				let filtered = [...this.allRules]
				if (this.selectedLevel) filtered = filtered.filter(i => i.level === this.selectedLevel)
				if (this.searchKeyword.trim()) {
					const k = this.searchKeyword.trim().toLowerCase()
					filtered = filtered.filter(i => 
						(i.title || '').toLowerCase().includes(k) || 
						(i.description || '').toLowerCase().includes(k)
					)
				}
				return filtered
			},
			checkNoMore(len) {
				this.noMore = this.currentPage * this.pageSize >= len
			},
			clearSearch() {
				this.searchKeyword = ''
				this.resetAndFilter()
			},
			selectLevel(level) {
				this.selectedLevel = this.selectedLevel === level ? null : level
				this.resetAndFilter()
			},
			onSearchConfirm() {
				this.resetAndFilter()
			},
			resetAndFilter() {
				this.rules = []
				this.currentPage = 1
				this.noMore = false
				this.applyFilter()
			},
 			getLevelLabel(l) {
 				return { basic: '初级', intermediate: '中级', advanced: '高级' }[l] || '初级'
 			},
 			// 判断是否已学习
 			isLearned(ruleId) {
 				return this.learnedRuleIds.includes(ruleId)
 			},
 			goToDetail(rule) {
 				uni.navigateTo({ url: `/pages/grammar/detail?ruleId=${rule.id}` })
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
		box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.04);
	}

	/* 搜索框 */
	.search-box {
		position: relative;
		margin-bottom: 20rpx;
		.search-input {
			width: 100%;
			height: 80rpx;
			background: #fff;
			border-radius: 40rpx;
			padding: 0 80rpx 0 40rpx;
			font-size: 28rpx;
			box-sizing: border-box;
			border: none;
			box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
		}
		.search-icon, .clear-icon {
			position: absolute;
			right: 30rpx;
			top: 50%;
			transform: translateY(-50%);
			font-size: 32rpx;
			color: #999;
		}
	}

	/* 难度筛选 */
	.category-section {
		.section-title {
			font-size: 28rpx;
			font-weight: 600;
			color: #2c3e50;
			margin-bottom: 16rpx;
		}
		.level-list {
			display: flex;
			flex-wrap: wrap;
			gap: 16rpx;
		}
		.level-item {
			background: #fff;
			padding: 14rpx 26rpx;
			border-radius: 30rpx;
			font-size: 26rpx;
			color: #2c3e50;
			box-shadow: 0 2rpx 6rpx rgba(0,0,0,0.04);
			&.active {
				background: #ebf5fb;
				border: 2rpx solid #3498db;
				color: #3498db;
			}
		}
	}

	/* 内容区域 */
	.content-box {
		padding: 0 20rpx 40rpx;
	}
	.rule-list {
		margin-top: 10rpx;
	}
	.rule-item {
		background: #fff;
		border-radius: 16rpx;
		padding: 28rpx;
		margin-bottom: 16rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
		&:active {
			transform: scale(0.98);
		}
 			.rule-info {
 				flex: 1;
 				.rule-header {
 					display: flex;
 					align-items: center;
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
 				}
 				.learned-tag {
 					width: 32rpx;
 					height: 32rpx;
 					border-radius: 50%;
 					background-color: #2ec770;
 					display: flex;
 					align-items: center;
 					justify-content: center;
 					color: #fff;
 					font-size: 20rpx;
 					flex-shrink: 0;
 				}
 			.rule-title {
 				flex: 1;
 				min-width: 0;
 				font-size: 30rpx;
 				font-weight: 600;
 				color: #2c3e50;
 				word-break: break-word;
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
		}
		.rule-arrow {
			font-size: 40rpx;
			color: #ccc;
		}
	}

	/* 状态样式 */
	.empty-state, .loading-state {
		text-align: center;
		padding: 40rpx 0;
		font-size: 26rpx;
		color: #999;
	}
	.no-more-state {
		text-align: center;
		padding: 40rpx 0 calc(40rpx + env(safe-area-inset-bottom));
		font-size: 26rpx;
		color: #999;
	}
</style>