export const practiceQuestions = {
	1: [ // Must vs Have to
		{
			type: 'choice',
			scenario: '你在写公司的安全规定，你应该说：',
			sentence: 'All employees _______ wear safety helmets on site.',
			options: [
				{ text: 'have to', correct: false },
				{ text: 'must', correct: true },
				{ text: 'must have', correct: false },
				{ text: 'has to', correct: false }
			],
			explanation: '这是公司规章制度，属于主观强制要求，因此用 must。'
		},
		{
			type: 'choice',
			scenario: '因为堵车你必须赶火车，应该说：',
			sentence: 'I _______ leave now to catch the last train.',
			options: [
				{ text: 'must', correct: false },
				{ text: 'have to', correct: true },
				{ text: 'am must', correct: false },
				{ text: 'had must', correct: false }
			],
			explanation: '这是由于客观环境（堵车）造成的必要性，所以用 have to。'
		},
		{
			type: 'choice',
			scenario: '哪个表达是否定"禁止"？',
			sentence: 'Which means it is forbidden to smoke here?',
			options: [
				{ text: 'You don\'t have to smoke here.', correct: false },
				{ text: 'You mustn\'t smoke here.', correct: true },
				{ text: 'You needn\'t smoke here.', correct: false },
				{ text: 'You not must smoke here.', correct: false }
			],
			explanation: 'mustn\'t 表示强烈禁止，而 don\'t have to 只表示"不必做"，不表示禁止。这是语法中常见的考点。'
		}
	],
	2: [ // Should vs Ought to
		{
			type: 'choice',
			scenario: '在邮件中你给对方建议，哪个更合适？',
			sentence: '_______ check the figures again before the meeting.',
			options: [
				{ text: 'You ought to', correct: false },
				{ text: 'You should', correct: true },
				{ text: 'You ought', correct: false },
				{ text: 'You should to', correct: false }
			],
			explanation: '在语法表达中，should 比 ought to 更常用、更直接。'
		},
		{
			type: 'choice',
			scenario: '问对方意见时，应该说：',
			sentence: '_______ we proceed with this plan?',
			options: [
				{ text: 'Ought', correct: false },
				{ text: 'Should', correct: true },
				{ text: 'Ought to', correct: false },
				{ text: 'Shall to', correct: false }
			],
			explanation: 'Ought to 不用于疑问句开头，我们只用 should。'
		},
		{
			type: 'choice',
			scenario: '哪个句子更符合现代英语？',
			options: [
				{ text: 'We ought to reconsider the proposal.', correct: false },
				{ text: 'We should reconsider the proposal.', correct: true },
				{ text: 'We ought reconsider the proposal.', correct: false },
				{ text: 'We have should reconsider.', correct: false }
			],
			explanation: 'Ought to 在现代写作中已经很少使用，should 更简洁有力。'
		}
	],
	6: [ // 现在进行时表将来
		{
			type: 'choice',
			scenario: '你已经和客户约定了会议，你会说：',
			options: [
				{ text: 'I meet the client tomorrow.', correct: false },
				{ text: 'I\'m meeting the client tomorrow.', correct: true },
				{ text: 'I meet the client tomorrow.', correct: false },
				{ text: 'I will meeting the client tomorrow.', correct: false }
			],
			explanation: '已经安排好的将来计划，用现在进行时表达。'
		},
		{
			type: 'choice',
			scenario: 'Which sentence is correct?',
			options: [
				{ text: 'We flying to Paris tomorrow.', correct: false },
				{ text: 'We are fly to Paris tomorrow.', correct: false },
				{ text: 'We are flying to Paris tomorrow.', correct: true },
				{ text: 'We flew to Paris tomorrow.', correct: false }
			],
			explanation: '现在进行时结构是主语 + am/is/are + 动词-ing。'
		},
		{
			type: 'choice',
			scenario: '你已经在日历上安排了会议，应该说：',
			sentence: '_______ the marketing team next Wednesday.',
			options: [
				{ text: 'I meet', correct: false },
				{ text: 'I meeting', correct: false },
				{ text: 'I\'m meeting', correct: true },
				{ text: 'I was meeting', correct: false }
			],
			explanation: '写在日程表上已经确定的安排，用现在进行时表将来。'
		}
	],
	7: [
		{
			type: 'choice',
			scenario: 'Look at those clouds! It _______ rain.',
			sentence: '',
			options: [
				{ text: 'is raining', correct: false },
				{ text: 'is going to rain', correct: true },
				{ text: 'rains', correct: false },
				{ text: 'will raining', correct: false }
			],
			explanation: '根据当前迹象预测即将发生的事，用 be going to。现在进行时不能这样用。'
		},
		{
			type: 'choice',
			scenario: 'I _______ start a new job next month.',
			options: [
				{ text: 'am going to', correct: true },
				{ text: 'am going', correct: false },
				{ text: 'going to', correct: false },
				{ text: 'going', correct: false }
			],
			explanation: '正确结构是 am/is/are + going to + 动词原形。'
		},
		{
			type: 'choice',
			scenario: 'Which is correct?',
			options: [
				{ text: 'Look! That car is going to crash.', correct: true },
				{ text: 'Look! That car is crashing.', correct: false },
				{ text: 'Look! That car crashes.', correct: false },
				{ text: 'Look! That car crashed.', correct: false }
			],
			explanation: '根据你现在看到的情况预测即将发生的事，用 be going to。'
		}
	],
	8: [
		{
			type: 'choice',
			scenario: '_______ you ever _______ to New York?',
			options: [
				{ text: 'Have ... gone', correct: false },
				{ text: 'Has ... been', correct: false },
				{ text: 'Have ... been', correct: true },
				{ text: 'Do ... go', correct: false }
			],
			explanation: '第二人称用 have，"去过某地"用 have been to。'
		},
		{
			type: 'choice',
			scenario: 'I _______ never _______ sushi.',
			options: [
				{ text: 'have ... try', correct: false },
				{ text: 'has ... tried', correct: false },
				{ text: 'have ... tried', correct: true },
				{ text: 'am ... tried', correct: false }
			],
			explanation: '第一人称用 have，现在完成时需要动词过去分词：try → tried。'
		},
		{
			type: 'choice',
			scenario: 'She _______ three movies this year.',
			options: [
				{ text: 'directed', correct: false },
				{ text: 'has directed', correct: true },
				{ text: 'directs', correct: false },
				{ text: 'is directing', correct: false }
			],
			explanation: '谈到今年发生的事（到现在还没结束），用现在完成时。'
		}
	],
	9: [
		{
			type: 'choice',
			scenario: 'I have worked in this company _______ 10 years.',
			options: [
				{ text: 'for', correct: true },
				{ text: 'since', correct: false },
				{ text: 'from', correct: false },
				{ text: 'during', correct: false }
			],
			explanation: 'for 后接时间段，表示持续多久，10 years 是时间段。'
		},
		{
			type: 'choice',
			scenario: 'She has been in Paris _______ last January.',
			options: [
				{ text: 'for', correct: false },
				{ text: 'since', correct: true },
				{ text: 'from', correct: false },
				{ text: 'after', correct: false }
			],
			explanation: 'since 后接过去的时间点，表示从那个时间点开始一直到现在。'
		},
		{
			type: 'choice',
			scenario: 'Which sentence is correct?',
			options: [
				{ text: 'I live here since 2010.', correct: false },
				{ text: 'I lived here since 2010.', correct: false },
				{ text: 'I have lived here since 2010.', correct: true },
				{ text: 'I am living here since 2010.', correct: false }
			],
			explanation: 'since 和一段时间连用，从过去到现在，必须用现在完成时。'
		}
	],
	12: [
		{
			type: 'choice',
			scenario: 'I think it _______ rain tomorrow.',
			options: [
				{ text: 'might', correct: true },
				{ text: 'might is', correct: false },
				{ text: 'might to', correct: false },
				{ text: 'might be', correct: false }
			],
			explanation: 'might/may/could 后直接接动词原形。'
		},
		{
			type: 'choice',
			scenario: '_______ I use your phone? （表示许可）',
			options: [
				{ text: 'Could', correct: true },
				{ text: 'Might', correct: false },
				{ text: 'Can not', correct: false },
				{ text: 'Is could', correct: false }
			],
			explanation: '表示请求许可时，Could I... 是常用礼貌表达。'
		},
		{
			type: 'choice',
			scenario: 'I think _______ be a problem with the delivery.',
			options: [
				{ text: 'it could not', correct: false },
				{ text: 'it mightn\'t', correct: true },
				{ text: 'it couldn\'t', correct: false },
				{ text: 'may not be', correct: false }
			],
			explanation: '表示"可能不"用 mightn\'t，couldn\'t 表示"不可能"，含义不同。'
		}
	],
	15: [
		{
			type: 'choice',
			scenario: 'There are _______ people on the train.',
			options: [
				{ text: 'too much', correct: false },
				{ text: 'too many', correct: true },
				{ text: 'enough', correct: false },
				{ text: 'very much', correct: false }
			],
			explanation: 'people 是可数名词复数，用 too many。'
		},
		{
			type: 'choice',
			scenario: 'The room is _______ for all of us.',
			options: [
				{ text: 'enough big', correct: false },
				{ text: 'big enough', correct: true },
				{ text: 'too big', correct: false },
				{ text: 'very big', correct: false }
			],
			explanation: 'enough 放在形容词后面。'
		},
		{
			type: 'choice',
			scenario: 'We don\'t have _______ time to finish the report.',
			options: [
				{ text: 'time enough', correct: false },
				{ text: 'enough time', correct: true },
				{ text: 'too time', correct: false },
				{ text: 'very time', correct: false }
			],
			explanation: 'enough 放在名词前面。'
		}
	],
	16: [
		{
			type: 'choice',
			scenario: 'That\'s the salesman _______ sold me the car.',
			options: [
				{ text: 'which', correct: false },
				{ text: 'who', correct: true },
				{ text: 'where', correct: false },
				{ text: 'what', correct: false }
			],
			explanation: '指代人用 who。'
		},
		{
			type: 'choice',
			scenario: 'This is the office _______ my father works.',
			options: [
				{ text: 'which', correct: false },
				{ text: 'who', correct: false },
				{ text: 'where', correct: true },
				{ text: 'what', correct: false }
			],
			explanation: '指代地点用 where。'
		},
		{
			type: 'choice',
			scenario: 'This is the book _______ I bought yesterday.',
			options: [
				{ text: 'what', correct: false },
				{ text: 'who', correct: false },
				{ text: 'which', correct: true },
				{ text: 'where', correct: false }
			],
			explanation: '指代事物用 which 或 that。'
		}
	],
	default: [
		{
			type: 'choice',
			scenario: 'General grammar question',
			sentence: 'Which sentence is correct?',
			options: [
				{ text: 'Option A', correct: true },
				{ text: 'Option B', correct: false },
				{ text: 'Option C', correct: false },
				{ text: 'Option D', correct: false }
			],
			explanation: 'This is the correct explanation.'
		},
		{
			type: 'choice',
			scenario: 'Second question',
			sentence: 'Which is the best choice?',
			options: [
				{ text: 'First', correct: false },
				{ text: 'Second', correct: true },
				{ text: 'Third', correct: false },
				{ text: 'Fourth', correct: false }
			],
			explanation: 'Second is the correct answer.'
		},
		{
			type: 'choice',
			scenario: 'Third question',
			sentence: 'Choose the correct one:',
			options: [
				{ text: 'Answer one', correct: false },
				{ text: 'Answer two', correct: false },
				{ text: 'Answer three', correct: true },
				{ text: 'Answer four', correct: false }
			],
			explanation: 'Answer three is correct.'
		}
	]
}
