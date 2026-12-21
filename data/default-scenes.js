// BEC商务常用场景 - 默认静态数据
// 格式: 场景 → 句子(中文说明 + 英文例句)
export const defaultScenes = [
  {
    id: 'negotiation',
    title: '商务谈判',
    description: '价格、付款、交货谈判常用表达',
    icon: '🤝',
    sentences: [
      {
        cn: '请求对方确认订单价格',
        en: 'Could you please confirm the price for this order?'
      },
      {
        cn: '我方报价（含运费）',
        en: 'We can offer you a price of $XX per unit with shipping included.'
      },
      {
        cn: '询问付款方式',
        en: 'What payment terms do you accept for this order?'
      },
      {
        cn: '确认交货时间',
        en: 'Could you let us know the estimated delivery date?'
      },
      {
        cn: '要求折扣',
        en: 'Could you offer us a discount if we place a large order?'
      },
      {
        cn: '同意分期付款',
        en: 'We accept payment by installments as you suggested.'
      }
    ]
  },
  {
    id: 'phone-call',
    title: '电话沟通',
    description: '电话会议/留言常用表达',
    icon: '📞',
    sentences: [
      {
        cn: '自我介绍',
        en: 'Hello, this is [Name] from [Company].'
      },
      {
        cn: '来电找人',
        en: 'Could I speak to [Name], please?'
      },
      {
        cn: '对方不在，请留言',
        en: 'I’m afraid [Name] is not available at the moment. Can I take a message?'
      },
      {
        cn: '请求回电',
        en: 'Could you ask him to call me back at this number when he’s available?'
      },
      {
        cn: '确认会议时间',
        en: 'Could we confirm the time for our meeting next week?'
      },
      {
        cn: '推迟会议',
        en: 'I’m afraid we need to reschedule our meeting to another date.'
      }
    ]
  },
  {
    id: 'job-interview',
    title: '商务面试',
    description: '英文面试常用表达',
    icon: '👔',
    sentences: [
      {
        cn: '自我介绍开场白',
        en: 'Good morning. Thank you for giving me the opportunity for this interview.'
      },
      {
        cn: '介绍工作经验',
        en: 'I have three years of experience in marketing field.'
      },
      {
        cn: '询问职位职责',
        en: 'Could you tell me more about the daily responsibilities of this position?'
      },
      {
        cn: '询问企业文化',
        en: 'How would you describe the company culture?'
      },
      {
        cn: '结束提问',
        en: 'Do you have any questions for me?'
      },
      {
        cn: '感谢面试',
        en: 'Thank you for your time. I look forward to hearing from you soon.'
      }
    ]
  },
  {
    id: 'email',
    title: '商务邮件',
    description: '邮件开头结尾常用表达',
    icon: '📧',
    sentences: [
      {
        cn: '邮件主题',
        en: 'Subject: [Topic] - [Company]'
      },
      {
        cn: '开场白打招呼',
        en: 'Dear [Mr./Ms. Last Name],'
      },
      {
        cn: '回复邮件开头',
        en: 'Thank you for your email dated [date].'
      },
      {
        cn: '结尾祝福',
        en: 'Best regards,'
      },
      {
        cn: '署名',
        en: '[Your Name]\n[Your Title]\n[Company]'
      },
      {
        cn: '催促回复',
        en: 'I look forward to hearing from you soon.'
      }
    ]
  },
  {
    id: 'order',
    title: '订单处理',
    description: '确认订单/修改订单/取消订单常用表达',
    icon: '📦',
    sentences: [
      {
        cn: '确认收到订单',
        en: 'We are pleased to confirm your order No. [number]'
      },
      {
        cn: '通知订单已发货',
        en: 'We are writing to inform you that your order has been shipped.'
      },
      {
        cn: '询问库存情况',
        en: 'Could you check if this item is in stock?'
      },
      {
        cn: '请求修改订单',
        en: 'We would like to make a few changes to our order.'
      },
      {
        cn: '取消订单',
        en: 'We regret that we need to cancel this order.'
      }
    ]
  },
  {
    id: 'meeting',
    title: '会议安排',
    description: '安排会议/确定日程常用表达',
    icon: '📅',
    sentences: [
      {
        cn: '提议会议时间',
        en: 'Would next Monday at 10am work for you?'
      },
      {
        cn: '确认会议安排',
        en: 'I’m writing to confirm our meeting on [date] at [time].'
      },
      {
        cn: '请求调整会议',
        en: 'Unfortunately, I need to change the time of our meeting.'
      },
      {
        cn: '会议纪要总结',
        en: 'Following our meeting, I’d like to summarize the key points we discussed.'
      },
      {
        cn: '确认行动项',
        en: 'The next step is for [Name] to complete [task] by [date].'
      }
    ]
  },
  {
    id: 'visit',
    title: '来访接待',
    description: '接待客户来访常用表达',
    icon: '🤝',
    sentences: [
      {
        cn: '欢迎来访',
        en: 'Welcome to our company! It’s great to finally meet you in person.'
      },
      {
        cn: '引导参观',
        en: 'Let me show you around our office.'
      },
      {
        cn: '举杯致辞',
        en: 'I’d like to propose a toast to our successful cooperation.'
      },
      {
        cn: '感谢接待',
        en: 'Thank you for your warm hospitality.'
      }
    ]
  }
]
