const cloud = require('wx-server-sdk');

cloud.init({
	env: cloud.DYNAMIC_CURRENT_ENV
});

exports.main = async () => {
	const wxContext = cloud.getWXContext();
	// 跨账号调用时，由此拿到来源方小程序/公众号 AppID
	console.log(wxContext.FROM_APPID)
	// 跨账号调用时，由此拿到来源方小程序/公众号的用户 OpenID
	console.log(wxContext.FROM_OPENID)
	// 跨账号调用、且满足 unionid 获取条件时，由此拿到同主体下的用户 UnionID
	console.log(wxContext.FROM_UNIONID)
	const appid = wxContext.FROM_APPID || wxContext.APPID;
	const openid = wxContext.FROM_OPENID || wxContext.OPENID;

	return {
		errCode: 0,
		errMsg: '',
		auth: JSON.stringify({
			appid,
			openid,
			ownerId: `${appid}_${openid}`
		})
	};
};