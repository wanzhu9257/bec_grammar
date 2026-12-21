<template>
	<view class="container">
		<view class="loading-wrap" v-if="loading">
			<text>加载中...</text>
		</view>
		
		<view class="rule-card" v-if="!loading && rule">
 			<view class="rule-header">
 			    <view class="title-container">
 			        <text class="rule-title">{{ rule.title }}</text>
 			        <text class="level-badge" :class="rule.level">{{ getLevelLabel(rule.level) }}</text>
 			        <button class="collect-btn" :class="{ collected: isCollected }" @click="toggleCollect">
 			        	<text>{{ isCollected ? '⭐ 已收藏' : '☆ 收藏' }}</text>
 			        </button>
 			    </view>
 				<text class="rule-summary">{{ rule.description }}</text>
 			</view>

 			<view class="rule-content">
 				<mp-html :content="rule.aiContent || rule.privateContent" />

 				<view class="tips-section" v-if="rule.bizTips && rule.bizTips.length">
 					<view class="section-subtitle">💡 使用建议</view>
 					<view class="tips-card">
 						<view class="tip-item" v-for="(tip, index) in rule.bizTips" :key="index">
 							<text class="tip-en">• {{ tip.en }}</text>
 							<text class="tip-cn">{{ tip.cn }}</text>
 						</view>
 					</view>
 				</view>
 			</view>
		</view>
		
		<view class="lab-entry-card" @click="goToLab">
			<view class="entry-content">
				<view class="entry-main">
					<text class="entry-icon">✨</text>
					<view class="entry-text">
						<text class="entry-title">BEC 语感辅助小助手</text>
						<text class="entry-desc">试试用这个知识点造个句，辅助校验</text>
					</view>
				</view>
				<view class="entry-arrow">立即尝试 ›</view>
			</view>
		</view>

		<view class="similar-section" v-if="similarRules.length">
			<text class="section-title">相关规则</text>
			<view class="similar-list">
				<view
					v-for="item in similarRules"
					:key="item.id"
					class="similar-item"
					@click="goToSimilarDetail(item.id)"
				>
					<text>{{ item.title }}</text>
					<text class="level-badge" :class="item.level">{{ getLevelLabel(item.level) }}</text>
				</view>
			</view>
		</view>
		
		<view class="bottom-spacing"></view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			ruleId: null,
			rule: null,
			similarRules: [],
			loading: false,
			cacheExpireHours: 24,
			isCollected: false,
			collectedIds: []
		}
	},
	onShareAppMessage() {
	  return {
	    title: `${this.rule.title} - BEC商务语法学习`,
	    path: `/pages/grammar/detail?ruleId=${this.ruleId}`,
	  }
	},
	onShareTimeline() {
	  return {
	    title: `${this.rule.title} - BEC商务语法学习`,
	    query: `ruleId=${this.ruleId}`
	  }
	},
	onLoad(options) {
		this.ruleId = parseInt(options.ruleId)
		this.loadRuleFromCloud()
	},
	methods: {
		markAsLearned() {
			try {
				const data = wx.getStorageSync('bec_learned_rules')
				let learnedIds = data ? JSON.parse(data) : []
				if (!Array.isArray(learnedIds)) learnedIds = []

				if (!learnedIds.includes(this.ruleId)) {
					learnedIds.push(this.ruleId)
					wx.setStorageSync('bec_learned_rules', JSON.stringify(learnedIds))
				}
			} catch (err) {
				console.log('标记已学习失败', err)
			}
		},
		goToLab() {
			uni.navigateTo({
				url: `/pages/lab/analysis?fromTitle=${encodeURIComponent(this.rule.title)}`
			})
			// try {
			// 	wx.setStorageSync('bec_lab_redirect_params', {
			// 		fromTitle: this.rule.title
			// 	})
			// } catch (e) {}
			// uni.switchTab({ url: '/pages/lab/analysis' })
		},
		loadRuleFromCloud() {
			this.loading = true
			const cachedRule = this.getDetailCache(this.ruleId)
			
			if (cachedRule) {
				this.rule = cachedRule
				uni.setNavigationBarTitle({ title: this.rule.title })
				this.checkCollectStatus()
				this.markAsLearned()
				this.loadSimilarRules()
				this.loading = false
				return
			}
			
			const db = wx.cloud.database()
			db.collection('bec_grammar').where({ id: this.ruleId }).get()
				.then(res => {
					this.loading = false
					if (res.data.length) {
						this.rule = res.data[0]
						uni.setNavigationBarTitle({ title: this.rule.title })
						this.checkCollectStatus()
						this.markAsLearned()
						this.saveDetailCache(this.ruleId, this.rule)
						this.loadSimilarRules()
					} else {
						uni.showToast({ title: '记录不存在', icon: 'none' })
					}
				})
				.catch(err => {
					this.loading = false
					console.error('获取失败', err)
					uni.showToast({ title: '加载失败', icon: 'none' })
				})
		},
		getDetailCache(ruleId) {
			try {
				const cacheStr = wx.getStorageSync('bec_grammar_detail_cache')
				if (!cacheStr) return null
				const cache = JSON.parse(cacheStr)
				const item = cache[ruleId]
				if (!item) return null
				
				const now = Date.now()
				const expire = this.cacheExpireHours * 3600000
				if (now - item.timestamp > expire) {
					delete cache[ruleId]
					wx.setStorageSync('bec_grammar_detail_cache', JSON.stringify(cache))
					return null
				}
				return item.rule
			} catch (err) {
				return null
			}
		},
		saveDetailCache(ruleId, rule) {
			try {
				const cacheStr = wx.getStorageSync('bec_grammar_detail_cache')
				let cache = cacheStr ? JSON.parse(cacheStr) : {}
				cache[ruleId] = { rule, timestamp: Date.now() }
				wx.setStorageSync('bec_grammar_detail_cache', JSON.stringify(cache))
			} catch (err) {}
		},
		loadSimilarRules() {
			if (!this.rule?.level) return
			const db = wx.cloud.database()
			const _ = db.command
			
			db.collection('bec_grammar')
				.where({
					level: this.rule.level,
					id: _.neq(this.ruleId)
				})
				.limit(3)
				.get()
				.then(res => {
					this.similarRules = res.data
				})
		},
		getLevelLabel(level) {
			return {
				basic: '初级',
				intermediate: '中级',
				advanced: '高级'
			}[level] || '初级'
		},
		goToSimilarDetail(id) {
			uni.navigateTo({ url: `/pages/detail/detail?ruleId=${id}` })
		},
		checkCollectStatus() {
			try {
				const data = wx.getStorageSync('bec_collected_rules')
				let collectedIds = data ? JSON.parse(data) : []
				this.isCollected = collectedIds.includes(this.ruleId)
			} catch (err) {
				this.isCollected = false
			}
		},
		toggleCollect() {
			try {
				console.log('click collect');
				const data = wx.getStorageSync('bec_collected_rules')
				let collectedIds = data ? JSON.parse(data) : []

				if (this.isCollected) {
					collectedIds = collectedIds.filter(id => id !== this.ruleId)
					uni.showToast({ title: '已取消收藏', icon: 'success' })
				} else {
					if (!collectedIds.includes(this.ruleId)) {
						collectedIds.push(this.ruleId)
					}
					uni.showToast({ title: '收藏成功', icon: 'success' })
				}

				wx.setStorageSync('bec_collected_rules', JSON.stringify(collectedIds))
				this.isCollected = !this.isCollected
			} catch (err) {
				uni.showToast({ title: '操作失败', icon: 'none' })
			}
		}
	}
}
</script>

<style lang="scss">
	page {
		background-color: #f5f5f5;
	}

	.loading-wrap {
		text-align: center;
		padding: 60rpx 0;
		color: #999;
		font-size: 28rpx;
	}

	.container {
		padding: 20rpx;
		box-sizing: border-box;
		background: #f5f5f5;
		min-height: 100vh;
	}

	.rule-card {
		background: white;
		border-radius: 16rpx;
		padding: 32rpx;
		margin-bottom: 32rpx;
		box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.08);
	}
	
	.rule-header {
	    margin-bottom: 32rpx;
	    padding-bottom: 20rpx;
	    border-bottom: 1rpx solid #eee;
	    
 	    .title-container {
 	        display: flex;
 	        align-items: flex-start; /* 顶部对齐，长标题换行更好看 */
 	        flex-wrap: wrap;     /* 如果标题极长，允许标签换行，否则会挤出屏幕 */
 	        gap: 16rpx;          /* 标题、标签、收藏按钮之间的间距 */
 	        width: 100%;
 	    }
 	
 	    .rule-title {
 	        flex: 1;
 	        min-width: 0;
 	        word-break: break-word;
 	        font-size: 40rpx;
 	        font-weight: bold;
 	        color: #2c3e50;
 	        line-height: 1.4;
 	    }
	    
	    .rule-title {
	        flex: 1;
	        min-width: 0;
	        word-break: break-all;
	        font-size: 40rpx;
	        font-weight: bold;
	        color: #2c3e50;
	    }
	    
	    .level-badge {
	        font-size: 22rpx;
	        padding: 4rpx 16rpx;
	        border-radius: 8rpx;
	        color: white;
	        white-space: nowrap;
	    }
	    
	    .level-badge.basic { background: #2ecc71; }
	    .level-badge.intermediate { background: #3498db; }
	    .level-badge.advanced { background: #e67e22; }
	    
	    .rule-summary {
	        background: #fdfdfd;
	        border-left: 4rpx solid #bdc3c7;
	        color: #7f8c8d;
	        font-style: italic;
	        padding: 16rpx 24rpx;
	        margin-top: 20rpx;
	    }
	}
	
	.rule-content {
		overflow: hidden;
	}

	.tips-section {
	    margin-top: 40rpx;
		.section-subtitle {
	        font-size: 32rpx;
	        font-weight: 600;
	        color: #2c3e50;
	        margin-bottom: 20rpx;
		}
		.tips-card {
			background: linear-gradient(135deg, #fff 0%, #f0f7ff 100%);
			border: 1rpx solid #d6eaff;
			border-left: 8rpx solid #3498db;
			border-radius: 12rpx;
			padding: 24rpx;
		}
		.tip-item {
			margin-bottom: 24rpx;
			padding-bottom: 16rpx;
			border-bottom: 1rpx dashed #d6eaff;
			&:last-child { margin-bottom: 0; border-bottom: none; }
		}
		.tip-en {
	        font-size: 30rpx;
	        font-weight: 500;
	        color: #2c3e50;
	        line-height: 1.6;
		}
		.tip-cn {
			display: inline-block;
			font-size: 26rpx;
			color: #5d6d7e;
			background: rgba(52, 152, 219, 0.05);
			padding: 4rpx 12rpx;
			border-radius: 6rpx;
		}
	}

  			.collect-btn {
  				display: inline-flex;
  				align-items: center;
  				justify-content: center;
  				padding: 8rpx 16rpx;
  				border: 1rpx solid #e67e22;
  				border-radius: 30rpx;
  				background-color: #fff;
  				flex-shrink: 0;
  				text {
  					font-size: 24rpx;
  					color: #e67e22;
  				}
  				&.collected {
  					background-color: #e67e22;
  					text {
  						color: #fff;
  					}
  				}
  			}


	.lab-entry-card {
		margin: 20rpx 0 40rpx;
		padding: 30rpx;
		background: linear-gradient(135deg, #fff 0%, #f0f7ff 100%);
		border: 2rpx solid #d6eaff;
		border-radius: 20rpx;
		box-shadow: 0 4rpx 12rpx rgba(52, 152, 219, 0.1);
		&:active { background: #e1f0ff; }
	}
	.entry-content {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.entry-main {
		display: flex;
		align-items: center;
		gap: 20rpx;
	}
	.entry-icon {
		font-size: 44rpx;
		background: #fff;
		width: 80rpx;
		height: 80rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		box-shadow: 0 4rpx 8rpx rgba(0,0,0,0.05);
	}
	.entry-text {
		.entry-title {
			display: block;
			font-size: 32rpx;
			font-weight: bold;
			color: #2c3e50;
		}
		.entry-desc {
			font-size: 24rpx;
			color: #7f8c8d;
			margin-top: 4rpx;
		}
	}
	.entry-arrow {
		font-size: 26rpx;
		color: #3498db;
		font-weight: bold;
	}

	.similar-section {
		background: white;
		border-radius: 16rpx;
		padding: 32rpx;
	}
	.section-title {
		font-size: 32rpx;
		font-weight: 600;
		color: #2c3e50;
		margin-bottom: 20rpx;
	}
	.similar-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 30rpx;
		padding: 16rpx 0;
		border-bottom: 1rpx solid #f0f0f0;
		&:last-child { border-bottom: none; }
	}

	.bottom-spacing {
		height: 40rpx;
	}
</style>