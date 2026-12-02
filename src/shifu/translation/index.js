export const samples = [
  {
    role: 'shifu',
    minute: 33,
    zh: '我在盘上圈了月柱的午火，传统上看作你所处的环境，我们一起看。',
    en: "I've circled 午火 in your month pillar. Traditionally it stands for your surroundings. Let's look at it together.",
  },
  {
    role: 'client',
    minute: 31,
    zh: '我在考虑明年换工作，可以一起看看吗？',
    en: "I've been thinking about changing jobs next year. Could we look at it together?",
  },
  {
    role: 'shifu',
    minute: 32,
    zh: '好的。我们先看你现在的大运：戊寅（2023–2032），土在身后托着你，适合沉淀、把根扎稳。',
    en: "Of course. Let's start with your current ten-year phase, 戊寅 (2023–2032): earth supports you from behind, a good time to settle and put down roots.",
  },
  {
    role: 'client',
    minute: 34,
    zh: '所以更多是节奏的问题，而不是行或不行？',
    en: "So it's more about pacing than a yes or no?",
  },
  {
    role: 'shifu',
    minute: 35,
    zh: '是的。命盘是一个视角，决定还在你自己。',
    en: 'Yes. The chart is one way of looking; the decision is still yours.',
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
