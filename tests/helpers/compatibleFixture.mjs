import { createServer } from 'node:http'
import { once } from 'node:events'

export async function listen(server) {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  return 'http://127.0.0.1:'+server.address().port
}
export function shutdown(server) {
  server.closeAllConnections()
  return new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()))
}
const delay = ms=>new Promise(resolve=>setTimeout(resolve,ms))
export async function compatibleFixture() {
  const state={requests:[],behavior:'normal',cancelled:0,sequence:0}
  const server=createServer(async (request,response)=>{
    const body=JSON.parse(Buffer.concat(await Array.fromAsync(request)).toString())
    const behavior=state.behavior
    state.requests.push({body,authorization:request.headers.authorization,url:request.url})
    const index=++state.sequence
    response.on('close',()=>{if (!response.writableFinished) state.cancelled++})
    const usage={prompt_tokens:133,completion_tokens:211}
    if (behavior==='quota' || behavior==='rate') {
      response.writeHead(429,{'Content-Type':'application/json'})
      response.end(JSON.stringify({error:{code:behavior==='quota'?'insufficient_quota':'rate_limit_exceeded'}}))
      return
    }
    const system=body.messages[0].content
    const user=body.messages.at(-1).content
    let text
    if (system.includes('correctIds')) {
      const {type}=JSON.parse(user)
      const options=(type==='single'||type==='multiple')?[{id:'a',text:'选项甲'},{id:'b',text:'选项乙'},{id:'c',text:'选项丙'}]:[]
      text=JSON.stringify({type,question:'根据知识点推导这个练习。',options,
        correctIds:type==='single'?['a']:type==='multiple'?['a','b']:[],solution:'仅在提交后显示的答案',explanation:'对比语义和实际执行结果。'})
      if (behavior==='bad-schema') text=JSON.stringify({type,question:'不完整'})
    } else if (system.includes('nextStep')) {
      text=JSON.stringify({feedback:'这段回答中的概念推导正确，请补全一个反例。',nextStep:'把同一机制应用到第二组输入。'})
    } else if (system.includes('多轮辅导')) {
      text='## 导师回复 '+index+'\n\n本次问题是：'+user+'。先从输出和输入的关系分析。'
    } else {
      const info=JSON.parse(user.slice(user.indexOf('\n')+1))
      text='## 模型示例讲解 '+info.title+' · '+index+'\n\n先识别输入和输出，再通过小例子验证行为。下面展示最小操作和结果的关系。\n\n~~~javascript\nconst value = 42;\nconsole.log(value);\n~~~\n\n运行后会打印 42。'
    }
    if (!body.stream) {
      response.writeHead(200,{'Content-Type':'application/json'})
      response.end(JSON.stringify({choices:[{message:{content:text},finish_reason:'stop'}],...(behavior!=='unknown'?{usage}:{})}))
      return
    }
    response.writeHead(200,{'Content-Type':'text/event-stream'})
    const frame=JSON.stringify({choices:[{delta:{content:text.slice(0,45)},finish_reason:null}]})
    const bytes=Buffer.from('data: '+frame+'\r\n\r\n')
    const middle=bytes.findIndex(byte=>byte>=240 || byte>=224)+1
    response.write(bytes.subarray(0,middle))
    await delay(40)
    if (response.destroyed) return
    response.write(bytes.subarray(middle))
    if (behavior==='slow' || behavior==='timeout') await delay(behavior==='timeout'?1500:370)
    if (response.destroyed) return
    if (behavior==='interrupted') { response.end(); return }
    response.write('data: '+JSON.stringify({choices:[{delta:{content:text.slice(45)},finish_reason:behavior==='truncated'?'length':'stop'}]})+'\n\n')
    if (behavior!=='unknown') response.write('data: '+JSON.stringify({choices:[],usage})+'\n\n')
    response.end('data: [DONE]\n\n')
  })
  const url=await listen(server)
  return {state,url,close:()=>shutdown(server)}
}
