// 云函数：获取语法规则列表（支持分页、筛选、搜索）
const cloud = require('wx-server-sdk')
cloud.init({
  timeout: 30000
})
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  try {
    const {
      currentPage,
      pageSize,
      selectedLevel,
      searchKeyword
    } = event

    // 构建查询条件
    let condit = {}

    // 按难度筛选
    if (selectedLevel) {
      condit.level = selectedLevel
    }

    // 关键词搜索（标题和描述中包含关键词）
    if (searchKeyword && searchKeyword.trim()) {
      const searchReg = db.RegExp({
        regexp: searchKeyword,
        options: 'i'
      })
      condit = _.and([
        condit,
        _.or([
          { title: searchReg },
          { description: searchReg }
        ])
      ])
    }

    // 构建查询
    let query = db.collection('bec_grammar')
      .field({
        id: true,
        title: true,
        description: true,
        level: true
      })
      .where(condit)

    // 第一页需要获取总数
    if (currentPage === 1) {
      const countRes = await query.count()
      const total = countRes.total

      // 查询当前页数据
      const dataRes = await query
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize)
        .get()

      return {
        code: 0,
        msg: '查询成功',
        data: {
          list: dataRes.data,
          total: total,
          hasMore: (currentPage * pageSize) < total
        }
      }
    } else {
      // 非第一页，总数已经知道，直接查询
      const dataRes = await query
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize)
        .get()

      const total = event.total || 0
      const hasMore = (currentPage * pageSize) < total

      return {
        code: 0,
        msg: '查询成功',
        data: {
          list: dataRes.data,
          hasMore: hasMore
        }
      }
    }

  } catch (err) {
    console.error('查询失败', err)
    return {
      code: 500,
      msg: '查询失败',
      error: err.message
    }
  }
}
