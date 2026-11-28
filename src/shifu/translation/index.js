export const samples = [
  {
    role: 'shifu',
    zh: '你月柱里的午火，传统上看作你所处的环境。我们一起看看。',
    en: 'I marked 午火 in your month pillar. Traditionally it stands for your surroundings. Let’s look at it together.',
  },
  { role: 'client', zh: '所以这不是在说我能不能通过？', en: 'So it’s more than a yes or no?' },
  {
    role: 'shifu',
    zh: '命盘是一个视角，决定还在你自己。',
    en: 'The chart is one way of looking. The decision is still yours.',
  },
];
export const mockTranslation = {
  translate(text, language) {
    const source = language === 'en' ? 'en' : 'zh';
    const sample = samples.find((line) => line[source] === text.trim());
    return sample
      ? { zh: sample.zh, en: sample.en }
      : {
          [source]: text,
          [source === 'en' ? 'zh' : 'en']:
            source === 'en' ? '（此句暂无示例译文）' : '(Sample translation unavailable)',
        };
  },
};
