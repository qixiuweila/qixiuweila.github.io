// 中文为本站译文。note 一栏是本站的读签札记，不属于引文。
const quotes = [
  {
    id: 'time', topic: 'finance', name: '约翰·博格', author: 'John C. Bogle',
    cn: '时间是你的朋友，冲动是你的敌人。', en: 'Time is your friend. Impulse is your enemy.',
    title: 'Reinventing Mutual Funds', date: '2001', url: 'https://johncbogle.com/speeches/JCB_Forrester_6-01.pdf#page=8',
    context: '博格在演讲结尾提醒听众，网络让人随时都能交易，也让人更容易跟着短期波动跑。',
    note: '有时，给一个决定多留一晚，比再看十条消息更有用。'
  },
  {
    id: 'turing', topic: 'ai', name: '艾伦·图灵', author: 'Alan Turing',
    cn: '我们只能看清前方一小段路，但就这一段，已经有许多事要做。', en: 'We can only see a short distance ahead, but we can see plenty there that needs to be done.',
    title: 'Computing Machinery and Intelligence', date: '1950', url: 'https://www.cs.toronto.edu/~frank/csc2501/Readings/R1_Turing/Turing-1950.pdf#page=29',
    context: '图灵在论文结尾讨论，究竟应该先教机器下棋，还是像教孩子那样教它说话。他把两条路都留给了后来的人。',
    note: '把今天看得清的那一小段路写下来。走到那里，再看看前面。'
  },
  {
    id: 'tide', topic: 'finance', name: '沃伦·巴菲特', author: 'Warren Buffett',
    cn: '毕竟，只有退潮时，你才知道谁在裸泳。', en: 'After all, you only find out who is swimming naked when the tide goes out.',
    title: '伯克希尔·哈撒韦 2001 年度股东信', date: '2001', url: 'https://www.berkshirehathaway.com/letters/2001pdf.pdf#page=9',
    context: '巴菲特谈的是再保险公司的偿付能力。如果巨灾和经济低迷同时到来，层层转手的风险最后会落到谁身上？',
    note: '风平浪静时，哪些风险暂时看不见？'
  },
  {
    id: 'silence', topic: 'ai', name: '安德烈·卡帕西', author: 'Andrej Karpathy',
    cn: '训练神经网络，连出错都能悄无声息。', en: 'Neural net training fails silently',
    title: 'A Recipe for Training Neural Networks', date: '2019', url: 'https://karpathy.github.io/2019/04/25/recipe/',
    context: '这是卡帕西训练指南里的一个小标题。图像左右翻转了，标签却忘了翻，程序可能依然正常运行，成绩甚至看起来还行。',
    note: '程序安静地跑完了。随手抽几条样本，看看它究竟学到了什么。'
  },
  {
    id: 'prepare', topic: 'finance', name: '霍华德·马克斯', author: 'Howard Marks',
    cn: '你无法预测未来，但可以提前准备。', en: 'You Can’t Predict. You Can Prepare.',
    title: 'You Can’t Predict. You Can Prepare.', date: '2001', url: 'https://www.oaktreecapital.com/docs/default-source/memos/2001-11-20-you-cant-predict-you-can-prepare.pdf',
    context: '这是马克斯一篇投资备忘录的标题。他区分了判断自己身处周期的哪个位置，和猜出下一次转折的日期。',
    note: '明天会不会下雨，还说不准。出门时，包里可以留个放伞的位置。'
  },
  {
    id: 'begin', topic: 'ai', name: '吴恩达', author: 'Andrew Ng',
    cn: '要是你已经成功地把 AI 学得一塌糊涂，恭喜，你已经上路了！', en: 'If you’ve succeeded at sucking at AI -- congratulations, you’re on your way!',
    title: 'The Batch · 第 164 期', date: '2022', url: 'https://www.deeplearning.ai/the-batch/issue-164',
    context: '吴恩达在给初学者的信中谈到冒充者综合征。他也大方承认，自己前一天刚调错了超参数。',
    note: '第一个报错很具体。循着它找下去，常常就知道下一课该学什么了。'
  },
  {
    id: 'price', topic: 'finance', name: '霍华德·马克斯', author: 'Howard Marks',
    cn: '买什么固然重要，关键还得看花了多少钱。', en: 'It’s not what you buy, it’s what you pay that counts.',
    title: 'On Bubble Watch', date: '2025', url: 'https://www.oaktreecapital.com/insights/memo/on-bubble-watch',
    context: '马克斯回顾了曾备受追捧的美国“漂亮五十”公司。出色的企业也可能被市场赋予过高的价格。',
    note: '一件好东西，贵到什么程度，我会愿意放手？'
  },
  {
    id: 'tools', topic: 'ai', name: '李飞飞', author: 'Fei-Fei Li',
    cn: '工具由人制造，由人部署，也得由人用好。', en: 'Tools are made by humans, are being deployed by humans, and should be used properly by humans.',
    title: 'Science Friday · 李飞飞访谈', date: '2023', url: 'https://www.sciencefriday.com/segments/artificial-intelligence-dr-fei-fei-li/',
    context: '李飞飞在访谈中谈到以人为本的人工智能。无论是谁设计、部署和使用工具，都要对自己的选择负责。',
    note: '算法能排出先后。至于谁应该排在前面，取决于人选择了什么标准。'
  },
  {
    id: 'haystack', topic: 'finance', name: '约翰·博格', author: 'John C. Bogle',
    cn: '别在干草堆里找针了。把整堆干草买下来吧！', en: 'Don’t look for the needle in the haystack. Just buy the haystack!',
    title: 'Vanguard · 500 指数基金访谈（转引）', date: '2026', url: 'https://corporate.vanguard.com/content/corporatesite/us/en/corp/articles/a-behind-the-scenes-look-at-vanguard-500-index-fund.html',
    context: '博格用干草堆比喻整个市场，用针比喻少数表现突出的股票。这里的年份是访谈转引的时间。',
    note: '承认自己找不到那根针，心里反倒宽了一点。'
  },
  {
    id: 'discover', topic: 'ai', name: '理查德·萨顿', author: 'Richard Sutton',
    cn: '我们希望智能体能像人一样去发现，而不只是装下人类已有的发现。', en: 'We want AI agents that can discover like we can, not which contain what we have discovered.',
    title: 'The Bitter Lesson', date: '2019', url: 'https://nparikh.org/assets/pdf/sipa6545/readings/sutton-bitter-lesson.pdf#page=4',
    context: '萨顿回顾了计算机下棋、语音识别等领域的历史，讨论为什么让机器自己搜索和学习往往更有长远价值。',
    note: '给机器一张现成的地图，和让它学会画地图，会带来怎样不同的结果？'
  },
  {
    id: 'fear', topic: 'finance', name: '沃伦·巴菲特', author: 'Warren Buffett',
    cn: '别人贪婪时，我们力求心存畏惧。别人恐惧时，我们才敢贪婪。', en: 'we simply attempt to be fearful when others are greedy and to be greedy only when others are fearful.',
    title: '伯克希尔·哈撒韦 1986 年度股东信', date: '1986', url: 'https://www.berkshirehathaway.com/letters/1986.html',
    context: '巴菲特先说自己无法预知恐惧和贪婪何时来去，接着用这句话说明他如何约束自己的行为。英文摘录自冒号后的分句。',
    note: '人群忽然转向时，先问一句，变的是事实，还是气氛？'
  },
  {
    id: 'intelligence', topic: 'ai', name: '约翰·麦卡锡', author: 'John McCarthy',
    cn: '在现实世界中达成目标的能力里，负责计算的那一部分，就是智能。', en: 'Intelligence is the computational part of the ability to achieve goals in the world.',
    title: 'What Is Artificial Intelligence?', date: '2007', url: 'https://www-formal.stanford.edu/jmc/whatisai/node1.html',
    context: '面对“智能究竟是什么”这个问题，麦卡锡从实现目标的能力谈起。他还指出，人、动物和机器表现出的智能各有不同。',
    note: '一个系统算得很快。换个环境，它还能找到实现目标的办法吗？'
  }
];
