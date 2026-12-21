import path from 'path';
import fs from 'fs-extra'; // fs-extra 为三方库，需安装依赖
import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';

function copyFile() {
	return {
		enforce: 'post',
		async writeBundle() {
			const srcPath = path.resolve(__dirname, 'cloudfunctions');
			const destPath = path.join(
				__dirname,
				'unpackage/dist',
				process.env.NODE_ENV === 'production' ? 'build' : 'dev',
				process.env.UNI_PLATFORM,
				'cloudfunctions'
			);
			console.log('src:' + srcPath , 'des:' + destPath);
			try {
				// 检查源目录是否存在，防止报错
				if (await fs.pathExists(srcPath)) {
					await fs.copy(srcPath, destPath);
					console.log('✅ 云函数目录已成功拷贝至:', destPath);
				} else {
					console.warn('⚠️ 未找到 cloudfunctions 源目录，跳过拷贝。');
				}
			} catch (err) {
				console.error('❌ 拷贝云函数失败:', err);
			}
		},
	};
}

export default defineConfig({
	plugins: [uni(), copyFile()],
});
