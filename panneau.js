'use strict'
const http = require('node:http')
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

function controller(create, delay=setTimeout, cancel=clearTimeout) {
  let client=null, retry=null, timeout=null, attempts=0, since=null, due=null, status='Arrêté'
  function stop(reason='Arrêté'){
    cancel(retry); cancel(timeout)
    retry=timeout=due=since=null
    attempts=0
    status=reason
    const old=client
    client=null
    try { old?.end() } catch {}
  }
  function offline(){
    cancel(timeout)
    client=null
    since=null
    if (attempts>=6) return stop('Serveur inaccessible')
    const ms=Math.min(60000,2000*2**attempts++)
    due=Date.now()+ms
    status='Reconnexion'
    retry=delay(()=>{ retry=due=null; start() },ms)
  }
  function start(){
    if(client || retry) return
    status='Connexion…'
    let c
    try { client=c=create() } catch { offline(); return }
    timeout=delay(()=>{
      if(client!==c || since) return
      offline()
      try { c.end() } catch {}
    },30000)
    c.on('error',()=>{ if(client===c) status='Erreur réseau' })
    c.once('spawn',()=>{
      if(client!==c) return
      cancel(timeout)
      attempts=0
      since=Date.now()
      status='En ligne'
    })
    c.once('kicked',()=>{ if(client===c) stop('Expulsé par le serveur') })
    c.once('end',()=>{ if(client===c) offline() })
  }
  return {start,stop,state:()=>({status,active:!!(client||retry),attempts,
    duration:since?Math.floor((Date.now()-since)/1000):0,
    wait:due?Math.max(0,Math.ceil((due-Date.now())/1000)):0})}
}

function server(bot,key,config){
  const hash=s=>crypto.createHash('sha256').update(s).digest()
  const page=fs.readFileSync(path.join(__dirname,'panneau.html'))
  return http.createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'")
    if(req.url==='/' && req.method==='GET'){
      res.setHeader('Content-Type','text/html; charset=utf-8')
      return res.end(page)
    }
    if(!crypto.timingSafeEqual(hash(req.headers.authorization||''),hash('Bearer '+key))){
      res.writeHead(401);return res.end()
    }
    if(req.method==='POST' && req.url==='/start') bot.start()
    else if(req.method==='POST' && req.url==='/stop') bot.stop()
    else if(req.method!=='GET'||req.url!=='/state'){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type','application/json')
    res.end(JSON.stringify({...bot.state(),address:config.server.ip+':'+config.server.port,name:config['bot-account'].username}))
  })
}
module.exports={controller,server}
if(require.main===module){
  const config=require('./settings.json')
  const mineflayer=require('mineflayer')
  const key=process.env.PANEL_KEY
  if(!key || !/^[!-~]{24,128}$/.test(key)) throw Error('Définir PANEL_KEY (24 à 128 caractères ASCII sans espace)')
  const account=config['bot-account']
  const bot=controller(()=>mineflayer.createBot({
    host:config.server.ip,port:config.server.port,version:config.server.version||false,
    username:account.username,auth:account.type,password:account.password||undefined,
    checkTimeoutInterval:30000
  }))
  const app=server(bot,key,config)
  app.listen(Number(process.env.PORT||5000),process.env.PANEL_HOST||'127.0.0.1')
  for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>{bot.stop();app.close();setTimeout(()=>process.exit(),1000).unref()})
}
