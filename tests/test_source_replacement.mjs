// Plinx-Extra replaces the retired provider, including stale cached nodes.
import assert from 'node:assert/strict';
import {generate,node} from './helpers/substore.mjs';
const household=node('家宽入口','Plinx-home',{type:'vless'});
const active=[household,node('家宽HY2','Plinx-home'),node('HK[01]-新来源'),node('US[01]-新来源'),node('JP[01]-新来源'),node('剩余流量-新来源')];
const retired=[node('HK[99]-停用节点','Plinx-high'),node('US[99]-停用节点','Plinx-high'),node('停用流量','Plinx-high')];
for(const target of ['ClashMeta','Surge']){
 for(const loader of [false,true]){
  const {g,config,output}=await generate(target,[...active,...retired],{surgeVless:true},undefined,loader);
  assert(!output.includes('停用节点')&&!output.includes('停用流量'));
  assert.deepEqual(g.get('🇭🇰 香港节点').proxies,['HK[01]-新来源']);
  assert.deepEqual(g.get('🇯🇵 日本节点').proxies,['JP[01]-新来源']);
  assert.deepEqual(g.get('🇺🇸 美国节点').proxies,['US[01]-新来源']);
  assert.deepEqual(g.get('♻️ 美国自动').proxies,['US[01]-新来源']);
  for(const name of ['♻️ 自动选择','🔯 故障转移'])assert.deepEqual(g.get(name).proxies,['HK[01]-新来源','US[01]-新来源','JP[01]-新来源']);
  for(const name of ['HK[01]-新来源','US[01]-新来源','JP[01]-新来源'])assert(g.get('🚀 手动选择').proxies.includes(name));
  assert(!g.has('🧩 Extra 节点'),'replacement is normal high-speed input, not an independent pool');
  assert.equal(g.get('🤖 AI 平台').proxies[0],'🏠 家宽节点');
  assert.equal(g.get('Claude').proxies[0],'🏠 家宽 IPv4');
  assert.equal(g.get('📄 arXiv').proxies[0],'🇭🇰 香港节点');
  const highOnly=await generate(target,active.filter(p=>p._subName==='Plinx-Extra'),{},undefined,loader);
  assert.equal(highOnly.g.get('🚀 默认代理').proxies[0],'♻️ 自动选择');
  if(config){assert(!config.proxies.some(p=>p.name.includes('停用')));}
 }
 // Existing house-entry relay options now find their upstream nodes in Extra.
 const relay=await generate(target,active,{surgeVless:true,residentialIPv4Relay:['HK[01]-新来源']});
 assert.deepEqual(relay.g.get('🔗 家宽中转').proxies,['HK[01]-新来源']);
 if(relay.config)assert.equal(relay.config.proxies.find(p=>p.name==='家宽入口')['dialer-proxy'],'🔗 家宽中转');
 else assert(/underlying-proxy=(?:"🔗 家宽中转"|🔗 家宽中转)(?:,|$)/.test(relay.output.split('\n').find(line=>line.startsWith('家宽入口 = '))));
 await assert.rejects(()=>generate(target,retired),/没有当前客户端支持/);
 const homeOnly=await generate(target,[household,...retired],{surgeVless:true});
 assert(!homeOnly.g.has('♻️ 自动选择'));
 assert(!homeOnly.g.has('🇭🇰 香港节点'));
 console.log(target+': Extra replaces high-speed source, retired cache/notice excluded, regions/auto/manual/relay inherited');
}
