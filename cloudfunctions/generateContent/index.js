// 云函数：generateBECContent
const cloud = require('wx-server-sdk')
cloud.init({
	timeout:600000
})
const db = cloud.database()
const fetch = require('node-fetch')

exports.main = async (event) => {
  try {
    const { action, ruleId, userText } = event
    // 语感分析动作 - 使用微信云开发AI扩展流式调用
    if (action == 'analyzeText') {
      if (!userText) return { code: 400, msg: '缺少用户输入' }
      
      const prompt = `你是BEC商务英语专家，请分析用户提供的句子，给出：
1. 改进后的更商务的表达
2. 得体度评分（格式类似 "A- (Professional)", "B (Good)", "A (Excellent)"）
3. 详细的分析和改进建议

请严格按照JSON格式返回，不要添加任何其他文字：
{
  "improved": "改进后的完整句子",
  "score": "评分等级",
  "details": "分析和改进建议，100字以内"
}

用户输入：${userText}`

      // 使用微信云开发AI扩展流式调用
	  const model = wx.cloud.extend.AI.createModel("hunyuan-exp");
      const aiRes = await model.streamText({
        data: {
          model: "hunyuan-turbos-latest",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2
        }
      });

      // 收集完整响应
      let fullContent = ''
      for await (let chunk of aiRes.eventStream) {
        if (chunk.data === "[DONE]") break
        try {
          const data = JSON.parse(chunk.data)
          // 处理思维链内容（如果有），这里只收集最终内容
          const content = data?.choices?.[0]?.delta?.content
          if (content) fullContent += content
        } catch (e) {
          // 解析失败跳过当前chunk
          console.warn('解析chunk失败', chunk.data, e)
        }
      }

      // 解析JSON结果
      const json = JSON.parse(fullContent.trim())
      return { code: 0, msg: '分析成功', data: json }
    }
    
    // 原有逻辑：生成语法内容
    if (!ruleId) return { code: 400, msg: '缺少 ruleId' }
 	console.log('ruleId:' + ruleId);
    // 1. 获取语法数据
    const res = await db.collection('bec_grammar').where({ id: ruleId }).get()
    if (!res.data.length) return { code: 404, msg: '未找到记录' }
    const rule = res.data[0]
 	const _id = rule._id
 	const title = rule.title
 	const privateContent = rule.privateContent
 	console.log('id:' + _id)
	
const prompt2 = `
你是BEC商务英语编辑器。
将以下内容处理成指定格式：
1. 一行英文、一行中文对照
2. 英文原样输出，contentHtml返回的内容中,中文外层包裹 <span class="cn"></span>
3. 输出干净的HTML富文本
4. 生成2条中英双语商务建议
5. 根据标题生成一段中文描述：解释标题含义 + 内容概述

只返回标准JSON，不要其他任何文字、解释、注释：
{
  "titleDesc": "根据标题生成的中文解释描述,控制在15个字以内",
  "contentHtml": "...一行英文一行中文对照，中文带 class=&quot;cn&quot; ...",
  "bizTips": [{"en":"...","cn":"..."}]
}

格式示例（中文必须带 class="cn"）：
<p>English line 1</p>
<p><span class="cn">中文对照行1</span></p>
<p>English line 2</p>
<p><span class="cn">中文对照行2</span></p>

标题：
${title}

内容：
${privateContent}
`

 const prompt = `
你是BEC商务英语语法专家。
仅根据下面的【标题】，完成两项任务：
1.titleDesc根据title写一段中文描述,限制在15个字以内
2.生成2条中英双语商务建议及示例说明(纯文本,不要带html标签,如:用一般现在时表示日常事务,示例:我经常做公交去上班),保存到bizTips字段中

只返回标准JSON，不要其他任何文字：
{
  "titleDesc": "中文描述",
  "bizTips": [{"en":"...","cn":"..."},{"en":"...","cn":"..."}]
}

标题：
${title}
`
     // 使用微信云开发AI扩展流式调用
	 
     const aiRes = await model.streamText({
       data: {
         model: "hunyuan-turbos-latest",
         messages: [{ role: "user", content: prompt }],
         temperature: 0.2
       }
     });

     // 收集完整响应
     let fullContent = ''
     for await (let chunk of aiRes.eventStream) {
       if (chunk.data === "[DONE]") break
       try {
         const data = JSON.parse(chunk.data)
         const content = data?.choices?.[0]?.delta?.content
         if (content) fullContent += content
       } catch (e) {
         console.warn('解析chunk失败', chunk.data, e)
       }
     }

     // 解析JSON结果
     const json = JSON.parse(fullContent.trim())
	console.log('json start')
	console.log(json)
	console.log('json end')
    // 3. 保存到数据库
    await db.collection('bec_grammar').doc(_id).update({
      data: {
        aiContent: json.contentHtml,
        bizTips: json.bizTips,
		description:json.titleDesc
      }
    })

    return { code: 0, msg: '生成成功', data: json }

  } catch (err) {
    return { code: 500, msg: '失败', error: err.message }
  }
}