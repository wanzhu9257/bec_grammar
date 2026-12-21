const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
});

exports.main = async (event, context) => {
	const wxContext = cloud.getWXContext();
	const appid = wxContext.FROM_APPID || wxContext.APPID;
	const openid = wxContext.FROM_OPENID || wxContext.OPENID;
	console.log('resource A login' + appid);
	return {
		appid,
		openid,
		ownerId: `${appid}_${openid}`
	};
};
