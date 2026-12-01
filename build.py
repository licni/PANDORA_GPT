from pathlib import Path
import base64, json
root = Path(__file__).resolve().parent
src = root / 'src'
head = (src / '00_head.html').read_text(encoding='utf-8')
js = '\n'.join(p.read_text(encoding='utf-8') for p in sorted(src.glob('*.js')))
pack = {p.stem: base64.b64encode(p.read_bytes()).decode('ascii') for p in sorted((root / 'assets/models').glob('*.glb'))}
js = js.replace('/*MODEL_PACK*/{}', json.dumps(pack, separators=(',', ':')))
wrap = "<script>\n\nfunction pandoraError(message){const box=document.getElementById('error');box.style.display='grid';box.textContent='無法啟動或繼續 3D 世界\\n'+message+'\\n請確認瀏覽器支援 WebGPU 或 WebGL2 並啟用硬體加速。';}\nwindow.addEventListener('error',e=>pandoraError(e.message));\ndocument.getElementById('world').addEventListener('webglcontextlost',e=>{e.preventDefault();pandoraError('GPU 繪圖環境已中斷，請重新整理頁面。')});\n(async()=>{try {\n"
end = "\n} catch(e) { pandoraError(e.message);console.error(e); }})();\n\n</script></body></html>\n"
(root / 'index.html').write_text(head + wrap + js + end, encoding='utf-8')
print('Built index.html')
