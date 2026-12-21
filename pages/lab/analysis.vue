<template>
	<view class="analysis-page">
 		<view class="header-section">
 			<view class="title">BEC 商务语感练习</view>
 			<view class="subtitle">帮您分析商务表达的准确性与得体度</view>
 		</view>

 		<view class="input-card">
			<textarea 
				v-model="userText" 
				class="text-input" 
				:placeholder="placeHolder" 
				maxlength="500"
			/>
			<view class="input-footer">
				<text class="word-count">{{ userText.length }}/500</text>
				<text class="clear-btn" v-if="userText" @click="userText = ''">清空</text>
			</view>
		</view>

		<button class="analyze-btn" :disabled="!userText || isAnalyzing" @click="handleAnalyze">
			<view class="btn-content">
				<text v-if="!isAnalyzing">✨ 开始语感校验</text>
				<text v-else>正在分析表达逻辑...</text>
			</view>
		</button>
		
		<view class="result-card main-card" v-if="hasResult">
		    <view class="tag suggestion">分析结果</view>
		    
		    <view class="content-item">
		        <text class="label">更商务的表达：</text>
		        <text class="text-blue">{{ analysisResult.improved }}</text>
		    </view>
		    
		    <view class="divider"></view>
		    
		    <view class="content-item">
		        <view class="analysis-meta">
		            <text class="label">得体度建议：</text>
					 <view class="score-box" :style="{backgroundColor: getScoreColor(parseScore(analysisResult.score).grade)}">
					    <text class="score-grade">{{parseScore(analysisResult.score).grade}}</text>
					    <text class="score-desc">{{parseScore(analysisResult.score).desc}}</text>
					  </view>
		        </view>
		        <text class="analysis-text">{{ analysisResult.details }}</text>
		    </view>
		</view>
		
		<view class="bottom-tips">※ 建议仅供参考</view>
	</view>
</template>

<script>
export default {
   data() {
     return {
 	  taskId: null,
 	  taskContent: '',
 	  fromTitle: '',
 	  placeHolder:'请输入您想校验的商务英语句子,如:We want to buy your products',
       userText: '',
       isAnalyzing: false,
       hasResult: false,
       analysisResult: {
         improved: '',
         score: '',
         details: ''
       }
     }
  	},
	onShareAppMessage() {
	  return {
	    title: 'BEC语感练习能手 - 帮你校验商务英语表达',
	    path: '/pages/home/home'
	  }
	},
	onShareTimeline() {
	  return {
	    title: 'BEC语感练习能手 - 帮你校验商务英语表达',
	    query: ''
	  }
	},
	onLoad(options) {
		// 取出跳转带来的参数
		const taskId = options.taskId
		const taskContent = decodeURIComponent(options.taskContent)
		const fromTitle = decodeURIComponent(options.fromTitle)
		
		// 接下来写你的业务逻辑
		console.log('任务ID：', taskId);
		console.log('任务内容：', taskContent);
		console.log('fromTitle:' + fromTitle);
		if (taskId && taskContent) {
			this.taskId = taskId;
			this.taskContent = taskContent;
			this.fromTitle = taskContent;
			this.placeHolder =taskContent;
		}
		if (fromTitle && fromTitle != 'undefined') {
			this.fromTitle = fromTitle
			this.placeHolder = `练习${fromTitle}，写一个商务英语句子`
		}
	},
    onShow() {
    	// 读取缓存传递过来的参数
   //  	try {
   //  		const params = wx.getStorageSync('bec_lab_redirect_params')
   //  		if (params) {
   //  			if (params.fromTitle) {
   //  				this.fromTitle = params.fromTitle
   //  				this.placeHolder = `练习${params.fromTitle}，写一个商务英语句子`
   //  			}
   //  			if (params.taskId && params.taskContent) {
   //  				this.taskId = params.taskId
			// 		this.fromTitle = params.taskContent
   //  				this.placeHolder = params.taskContent
   //  			}
   //  			// 读取后清除缓存，避免下次进来重复使用
   //  			wx.removeStorageSync('bec_lab_redirect_params')
   //  		} else {
			// 	this.fromTitle = '';
			// 	this.placeHolder = '请输入您想校验的商务英语句子,如:We want to buy your products';
			// }
   //  	} catch (e) {
   //  		console.error('读取跳转参数失败', e)
   //  	}
    },
  methods: {
	  parseScore(scoreStr) {
	    // 格式: "A (优秀)" → { grade: 'A', desc: '优秀' }
	    const match = scoreStr.match(/^([A-F])\s*\((.*?)\)$/)
	    if (match) {
	      return { grade: match[1], desc: match[2] }
	    }
	    // 解析失败兜底
	    return { grade: scoreStr[0] || '?', desc: scoreStr }
	  },
	  getScoreColor(grade) {
	    const colors = {
	      'A': '#16a34a', // 绿色 - 优秀
	      'B': '#3b82f6', // 蓝色 - 良好
	      'C': '#f59e0b', // 橙色 - 及格
	      'F': '#ef4444', // 红色 - 较差
	    }
	    return colors[grade] || '#64748b' // 默认灰色
	  },
    async handleAnalyze() {
      if (!this.userText.trim()) return
      this.hasResult = false;
	  const hasChinese = /[\u4e00-\u9fa5]/.test(this.userText);
	  if (hasChinese) {
	    uni.showToast({
	      title: '请输入英文句子进行分析',
	      icon: 'none'
	    })
	    return
	  }
	  this.isAnalyzing = true;
	  uni.showLoading({ title: '分析中...' })
      
const prompt = `你是BEC商务英语专家，用户正在练习语法点"${this.fromTitle}"，请分析用户提供的句子，给出：
1. 改进后的更商务的表达
2."score": "评分等级 (描述文字)"
"A (优秀)" - 语法正确，表达非常地道商务
"B (良好)" - 语法基本正确，表达尚可
"C (及格)" - 有一些语法/用词问题，需要改进
"F (较差)" - 严重语法错误，需要重写

3. 详细的分析和改进建议，重点检查"${this.fromTitle}"的使用是否正确

4. 额外说明
- 如果原句存在语法错误，请先纠正错误再给出改进版本；
- 如果原句完全不合理，请说明问题，并给出正确示例；
- 评分必须反映语法准确性和商务得体度，错误越多评分越低。

请严格按照JSON格式返回，不要添加任何其他文字：
{
  "improved": "改进后的完整句子",
  "score": "评分等级",
  "details": "分析和改进建议，100字以内"
}

用户输入：${this.userText}`
      
      try {
        // 使用微信云开发AI扩展流式调用
        const aiRes = await wx.cloud.extend.AI.createModel("hunyuan-exp").streamText({
          data: {
            model: "hunyuan-t1-latest",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.2
          }
        });

        // 收集完整响应，等全部返回后再一起显示
        let fullContent = ''
        for await (let event of aiRes.eventStream) {
          if (event.data === "[DONE]") break
          try {
            const data = JSON.parse(event.data)
            // 处理思维链内容，这里只收集最终内容
            const content = data?.choices?.[0]?.delta?.content
            if (content) fullContent += content
          } catch (e) {
            console.warn('解析chunk失败', event.data, e)
          }
        }

         // 解析JSON结果
         if (fullContent) {
           const json = JSON.parse(fullContent.trim())
           this.analysisResult = json
           this.hasResult = true
           // 如果是每日任务，标记完成
           if (this.taskId) {
             this.markTaskCompleted()
           }
         } else {
           uni.showToast({
             title: 'AI未返回内容，请重试',
             icon: 'none'
           })
         }
       } catch (err) {
         console.error('分析失败', err)
         uni.showToast({
           title: err.message || '调用失败，请重试',
           icon: 'none'
         })
       } finally {
         this.isAnalyzing = false
         uni.hideLoading()
       }
     },
     // 标记每日任务完成
     markTaskCompleted() {
       try {
         if (!this.taskId) return
         let tasksCache = wx.getStorageSync('bec_daily_tasks')
		 tasksCache = tasksCache ? JSON.parse(tasksCache) : {}
         tasksCache[this.taskId] = {
           completed: true,
           completedAt: Date.now()
         }
         wx.setStorageSync('bec_daily_tasks', JSON.stringify(tasksCache))
         // 提示完成
         uni.showToast({
           title: '任务完成!',
           icon: 'success'
         })
       } catch (err) {
         console.error('标记任务完成失败', err)
       }
     }
   }
 }
</script>

<style lang="scss" scoped>
	.score-box {
	  display: inline-flex;
	  align-items: center;
	  gap: 4rpx 8rpx;
	  padding: 4rpx 12rpx;
	  border-radius: 8rpx;
	  .score-grade {
	    color: white;
	    font-size: 24rpx;
	    font-weight: bold;
	  }
	  .score-desc {
	    color: white;
	    font-size: 22rpx;
	  }
	}

 	.status-tag { display: inline-block; padding: 4rpx 12rpx; background: #f0fdf4; color: #16a34a; border-radius: 8rpx; font-size: 24rpx; }
 .analysis-page {
	padding: 40rpx 30rpx calc(40rpx + env(safe-area-inset-bottom));
	background-color: #f8fafc;
	min-height: 100vh;
	box-sizing: border-box;

	.header-section {
		margin-bottom: 40rpx;
		.title { font-size: 44rpx; font-weight: bold; color: #1e293b; }
		.subtitle { font-size: 26rpx; color: #64748b; margin-top: 10rpx; }
	}

	.input-card {
		background: #fff;
		border-radius: 24rpx;
		padding: 30rpx;
		box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
		.text-input {
			  width: 100%;
			  height: 280rpx;
			  font-size: 32rpx;
			  line-height: 1.6;
			  color: #334155;
			  border: 1rpx solid #e2e8f0; 
			  border-radius: 8rpx;
			  
			  // 新增优化样式
			  padding: 16rpx 20rpx;  // 添加合理内边距，文字不会贴边
			  box-sizing: border-box;  // 确保padding不撑宽
			  background-color: #fafbfc;  // 轻微背景色区分
			  
			  // 焦点状态
			  &:focus {
			    border-color: #3b82f6;  // 聚焦时边框变蓝
			    background-color: #fff;
			    outline: none;
			  }
			  
			  // placeholder样式
			  &::placeholder {
			    color: #cbd5e1;
			  }
			  
			  // 重置微信默认样式
			  &::after {
			    display: none;
			  }
			
		}
		.input-footer {
			display: flex;
			justify-content: space-between;
			margin-top: 20rpx;
			font-size: 24rpx;
			color: #94a3b8;
			.clear-btn { color: #ef4444; }
		}
	}

	.analyze-btn {
		margin-top: 40rpx;
		height: 100rpx;
		background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
		border-radius: 50rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #fff;
		border: none;
		&[disabled] { opacity: 0.6; background: #94a3b8; }
		.btn-content { font-size: 32rpx; font-weight: 600; }
	}

	.result-card {
		background: #fff;
		border-radius: 20rpx;
		padding: 40rpx 30rpx;
		margin-bottom: 30rpx;
		position: relative;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.03);
		
		.tag {
			position: absolute; right: 24rpx; top: 24rpx;
			font-size: 20rpx; padding: 6rpx 16rpx; border-radius: 8rpx;
			&.suggestion { background: #eff6ff; color: #3b82f6; }
			&.points { background: #f0fdf4; color: #16a34a; }
		}

		.content-item {
			.label { font-size: 24rpx; color: #94a3b8; display: block; margin-bottom: 10rpx; }
			.text-gray { color: #64748b; font-size: 28rpx; }
			.text-blue { color: #1e293b; font-size: 32rpx; font-weight: 500; }
		}
		.divider { height: 1rpx; background: #f1f5f9; margin: 30rpx 0; }
	}

	.bottom-tips { text-align: center; font-size: 22rpx; color: #94a3b8; margin-top: 60rpx; }
}

</style>