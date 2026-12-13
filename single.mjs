import { readFileSync as read, readdirSync, writeFileSync } from 'node:fs'
const embedded = {}
for (const file of readdirSync('dist/art').filter(file => file.endsWith('.webp'))) {
  embedded[file.slice(0,-5)] = 'data:image/webp;base64,' + read('dist/art/' + file).toString('base64')
}
let html=read('dist/index.html','utf8')
const script=html.match(/<script [^>]*src="([^"]+)"[^>]*><\/script>/)
const styles=html.match(/<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/)
const js=read('dist'+script[1],'utf8')
const css=read('dist'+styles[1],'utf8').replaceAll('url(/art/table.webp)','var(--wood)')
html=html.replace(script[0],'').replace(styles[0],()=>'<style>'+css+'</style>')
  .replace('./art/avatar.webp',embedded.avatar)
  .replace('</body>',()=>'<script>window.cafeArt='+JSON.stringify(embedded)+';document.documentElement.style.setProperty("--wood","url("+window.cafeArt.table+")");</script><script type="module">'+js.replaceAll('</script','<\\/script')+'</script></body>')
if(!js.includes('cafeArt')||html.includes('url(/art/'))throw new Error('External resource in single-file build')
writeFileSync('../Cafe.html',html)
console.log('Cafe.html',Math.ceil(Buffer.byteLength(html)/1024),'KiB')
