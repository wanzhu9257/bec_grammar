<script>
	export default {
		globalData: {
			user: {},
			isLoggedIn: false
		},
		onLaunch: async function() {
			console.log('App Launch');
			// 初始化云开发
			wx.cloud.init({
				env: 'cloudbase-2g3wwq4877bf4dd7',
				traceUser: true
			});
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style lang="scss">
	/* 每个页面公共 css */
	page {
		background-color: #f5f5f5;
		font-size: 28rpx;
		box-sizing: border-box;
	}

	view, text, input, button, image {
		box-sizing: border-box;
	}
</style>
