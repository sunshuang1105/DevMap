import { expansionLessons } from './knowledge/expansionLessons'

// Text written for DevMap. Kept separately from model-generated lessons.
export const localLessons:Record<string,string> = {
  ...expansionLessons,
  'html-document': `## 一句话理解
HTML 文档结构告诉浏览器哪些信息用来解释网页，哪些内容应该出现在网页里。可以把它看成写给浏览器的一份页面说明。

## 从一个可以打开的页面开始

把这段代码保存为 **index.html**，再在浏览器里打开。

~~~html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>我的学习首页</title>
  </head>
  <body>
    <main>
      <h1>我的学习首页</h1>
      <p>今天先学习 HTML 文档结构。</p>
    </main>
  </body>
</html>
~~~

预期结果是标签页显示「我的学习首页」，页面显示一级标题和一段正文。浏览器先解析 HTML，再构建 DOM。打开开发者工具的「元素」面板，可以沿着 **html → body → main → h1** 找到标题。

## 每部分各做什么

| 部分 | 作用 | 可观察的变化 |
| --- | --- | --- |
| doctype | 让浏览器用标准模式渲染 | 在控制台检查 \`document.compatMode\`，标准模式返回 \`CSS1Compat\` |
| html 和 lang | 标记文档根及主要语言 | 辅助技术可用语言信息决定如何朗读 |
| head | 放标题、字符编码、视口等元信息 | 改 title 可以看到标签页名称变化 |
| body | 放页面正文与交互界面 | 改 h1 可以看到页面标题变化 |

**为什么需要 UTF-8 和视口设置？** UTF-8 声明帮助浏览器按正确编码读取中文字节，文件也要实际保存成 UTF-8。视口声明让移动浏览器按设备宽度计算页面布局。它本身不会让页面变成响应式，布局仍需 CSS。

## 自测

1. 让标签页名叫「DevMap」，但页面标题叫「HTML 学习」。需要分别改哪两行？
2. 在 main 中加入一个二级标题和一个列表，确认它们在 DOM 树中的父元素。
3. 接着学习语义化标签，尝试解释为什么主内容用 main，标题用 h1。`,
}
