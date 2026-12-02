import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import css from 'highlight.js/lib/languages/css'
import java from 'highlight.js/lib/languages/java'
import sql from 'highlight.js/lib/languages/sql'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import python from 'highlight.js/lib/languages/python'
import yaml from 'highlight.js/lib/languages/yaml'

for (const [name,language] of Object.entries({javascript,typescript,xml,css,java,sql,json,bash,python,yaml})) hljs.registerLanguage(name,language)

const md = new MarkdownIt({html:false,linkify:false,highlight(code,name) {
  const syntax = name==='vue' ? 'xml' : name
  if (!hljs.getLanguage(syntax) || code.length>24000) return ''
  return hljs.highlight(code,{language:syntax,ignoreIllegals:true}).value
}})
md.validateLink = (href:string)=>/^(https?:\/\/|mailto:)/i.test(href)
const link = md.renderer.rules.link_open
md.renderer.rules.link_open=(tokens,i,options,env,self)=>{
  tokens[i].attrSet('target','_blank')
  tokens[i].attrSet('rel','noopener noreferrer')
  return link ? link(tokens,i,options,env,self):self.renderToken(tokens,i,options)
}
md.renderer.rules.image=(tokens,i)=>md.utils.escapeHtml(tokens[i].content)
const fence=md.renderer.rules.fence!
md.renderer.rules.fence=(tokens,i,options,env,self)=>{
  const name=md.utils.escapeHtml(tokens[i].info.trim().split(/\s+/)[0] || '代码')
  return '<div class="workbench-code"><div class="workbench-code-head"><span>'+name+
    '</span><button type="button" data-copy-code>复制代码</button></div>'+fence(tokens,i,options,env,self)+'</div>'
}
export const renderWorkbenchMarkdown=(value:string)=>md.render(value)
