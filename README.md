# CET-6 精读词本

面向手机端单手刷词的个人六级阅读生词记忆本。纯静态 HTML / CSS / JavaScript + JSON 词库架构，托管于 GitHub Pages，随时在手机浏览器打开或添加到主屏幕使用。

## 核心功能

- **词表速刷**：单手点击整行展开查看搭配、六级阅读原句与中文翻译；展开时相邻词条柔和降噪聚焦当前词。
- **全局 / 单项遮盖释义**：一键隐藏全部中文释义进行主动回忆，轻触即可揭晓单个词条。
- **三色荧光语境高亮**：阅读原句中的目标词会随掌握程度（生疏 / 模糊 / 已掌握）实时切换玫瑰红、柠檬黄、薄荷绿半透明荧光高亮。
- **闪卡自测模式**：支持先看阅读原句猜词义、自动朗读、乱序刷词、仅刷未掌握词，以及底部拇指区三档打分。
- **语音朗读与本地持久化**：内置 Web Speech API 朗读单词与原句；掌握进度保存在本机 `localStorage`，支持 JSON 导出/导入备份。

## 词库结构（`data/words.json`）

新增六级阅读生词时，只需向 `data/words.json` 的 `words` 数组追加词条并推送到 GitHub：

```json
{
  "id": "20261206-deteriorate",
  "word": "deteriorate",
  "phonetic": "/dɪˈtɪəriəreɪt/",
  "pos": "v.",
  "meaning": "恶化，变坏；退化",
  "collocation": "deteriorate rapidly · deteriorating conditions",
  "sentence": "Without prompt intervention, soil quality will rapidly deteriorate across arid agricultural regions.",
  "sentenceCn": "若不及时干预，干旱农业地区的土壤质量将迅速恶化。",
  "batch": "2026.12.06 真题阅读1",
  "addedAt": "2026-12-06"
}
```
