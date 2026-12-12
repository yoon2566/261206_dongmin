const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = __dirname;
const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml'
};


function buildPortableGameHtml(entry) {
    let html=fs.readFileSync(path.join(root,entry),'utf8');
    const resources={};
    const types={'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};
    const assetRoot=path.join(root,'assets');
    const referencedText=html+fs.readdirSync(assetRoot).filter(n=>/\.(js|css)$/.test(n)).map(n=>fs.readFileSync(path.join(assetRoot,n),'utf8')).join('\n');
    for(const name of fs.readdirSync(assetRoot)){
        const ext=path.extname(name).toLowerCase();if(!types[ext])continue;
        if(!['.svg','.css','.js'].includes(ext)&&!referencedText.includes(name))continue;
        resources['assets/'+name]='data:'+types[ext]+';base64,'+fs.readFileSync(path.join(assetRoot,name)).toString('base64');
    }
    // Stylesheets embedded as data URLs need their own relative images embedded as well.
    for(const name of fs.readdirSync(assetRoot).filter(n=>n.endsWith('.css'))){
        const css=fs.readFileSync(path.join(assetRoot,name),'utf8').replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g,(all,q,value)=>{
            if(/^(data:|https?:|\/\/|#)/i.test(value))return all;
            const relative=path.posix.normalize('assets/'+value.split('?')[0]);
            if(!resources[relative])throw new Error('Missing stylesheet image: '+relative);
            return 'url("'+resources[relative]+'")';
        });
        resources['assets/'+name]='data:text/css;base64,'+Buffer.from(css).toString('base64');
    }
    // Pages the game opens in a frame cannot be fetched from a single-file build; carry them inline, as ASCII so the text survives any encoding guess.
    const pages={};
    for(const name of ['news-sources.html']){const file=path.join(root,name);if(fs.existsSync(file))pages[name]=fs.readFileSync(file,'utf8');}
    const bootstrap='(function(){window.PORTABLE_PAGES='+JSON.stringify(pages).replace(/[<\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))+';const files='+JSON.stringify(resources)+';function resolve(v){if(typeof v!=="string")return v;let k=v.split("?")[0].replace(/^\\.\\//,"");return files[k]||v;}for(const [proto,key]of [[HTMLImageElement.prototype,"src"],[HTMLScriptElement.prototype,"src"],[HTMLLinkElement.prototype,"href"]]){const d=Object.getOwnPropertyDescriptor(proto,key);if(d&&d.set)Object.defineProperty(proto,key,{...d,set(v){d.set.call(this,resolve(v));}});}const nativeSet=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){return nativeSet.call(this,k,/^(src|href)$/i.test(k)?resolve(v):v);};function fix(n){if(n.nodeType!==1)return;for(const a of ["src","href"]){const v=n.getAttribute(a);if(v&&resolve(v)!==v)nativeSet.call(n,a,resolve(v));}for(const ch of n.querySelectorAll("img[src],link[href]"))fix(ch);}new MutationObserver(ms=>{for(const m of ms){if(m.type==="attributes")fix(m.target);else for(const n of m.addedNodes)fix(n);}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src","href"]});})();';
    // Parser-created elements do not call DOM property setters; embed their URLs too.
    html=html.replace(/\b(src|href)=(['"])(assets\/[^'"]+)\2/g,(all,attr,q,value)=>resources[value.split('?')[0]]?attr+'='+q+resources[value.split('?')[0]]+q:all);
    html=html.replace(/url\((['"]?)(assets\/[^)'"?]+)(?:\?[^)'" ]*)?\1\)/g,(all,q,value)=>resources[value]?'url('+q+resources[value]+q+')':all);
    const shareAddress=Object.values(os.networkInterfaces()).flat().find(a=>a&&a.family==='IPv4'&&!a.internal&&!a.address.startsWith('169.254.'));
    const shareMeta=shareAddress?'<meta name="game-share-url" content="http://'+shareAddress.address+':8765/'+path.basename(entry)+'">':'';
    return html.replace('<head>','<head>'+shareMeta+'<script>'+bootstrap+'</script>');
}

const server = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1:8765');
    if(url.pathname==='/__download'){
        try{response.setHeader('Content-Type','text/html; charset=utf-8');response.setHeader('Cache-Control','no-store');response.end(buildPortableGameHtml('cold-war-tank-game.html'));}catch(error){response.writeHead(500).end('Game export failed');}return;
    }
    if(url.pathname==='/__share'){
        if(request.headers.origin==='null')response.setHeader('Access-Control-Allow-Origin','null');
        const addresses=Object.values(os.networkInterfaces()).flat().filter(a=>a&&a.family==='IPv4'&&!a.internal&&!a.address.startsWith('169.254.'));
        response.setHeader('Content-Type','application/json');response.setHeader('Cache-Control','no-store');
        response.end(JSON.stringify({url:addresses[0]?'http://'+addresses[0].address+':8765/cold-war-tank-game.html':''}));return;
    }
    const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'cold-war-tank-game.html';
    const target = path.resolve(root, relative);
    if (target !== root && !target.startsWith(root + path.sep)) {
        response.writeHead(403).end('Forbidden');
        return;
    }
    if(!['.html','.js','.css','.png','.jpg','.jpeg','.svg','.webp','.mp3','.wav','.ogg','.m4a','.ico'].includes(path.extname(target).toLowerCase())){response.writeHead(404).end('Not found');return;}
    fs.readFile(target, (error, data) => {
        if (error) {
            response.writeHead(404).end('Not found');
            return;
        }
        response.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        response.setHeader('Pragma', 'no-cache');
        response.setHeader('Content-Type', mime[path.extname(target).toLowerCase()] || 'application/octet-stream');
        response.end(data);
    });
});

server.listen(8765, '0.0.0.0', () => {
    console.log('Cold War Tank Game: http://127.0.0.1:8765/cold-war-tank-game.html');
});
