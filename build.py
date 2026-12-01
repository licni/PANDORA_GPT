from pathlib import Path
import argparse, base64, json
args = argparse.ArgumentParser()
mode = args.add_mutually_exclusive_group()
mode.add_argument("--web", action="store_true", help="fetch GLBs as individual web assets (default)")
mode.add_argument("--standalone", action="store_true", help="embed all GLBs; output exceeds GitHub single-file limit")
options = args.parse_args()
root = Path(__file__).resolve().parent
src = root / 'src'
head = (src / '00_head.html').read_text(encoding='utf-8')
js = '\n'.join(p.read_text(encoding='utf-8') for p in sorted(src.glob('*.js')))
pack = {} if not options.standalone else {p.stem: base64.b64encode(p.read_bytes()).decode('ascii') for p in sorted((root / 'assets/models').glob('*.glb'))}
js = js.replace('/*MODEL_PACK*/{}', json.dumps(pack, separators=(',', ':')))
wrap = "<script>\n\nfunction pandoraError(message){const box=document.getElementById('error');box.style.display='grid';box.textContent='無法啟動或繼續 3D 世界\\n'+message+'\\n請確認瀏覽器支援 WebGPU 或 WebGL2 並啟用硬體加速。';}\nwindow.addEventListener('error',e=>pandoraError(e.message));\ndocument.getElementById('world').addEventListener('webglcontextlost',e=>{e.preventDefault();pandoraError('GPU 繪圖環境已中斷，請重新整理頁面。')});\n(async()=>{try {\n"
end = "\n} catch(e) { pandoraError(e.message);console.error(e); }})();\n\n</script></body></html>\n"
(root / 'index.html').write_text(head + wrap + js + end, encoding='utf-8')
print('Built index.html', '(embedded assets; do not commit this large file)' if options.standalone else '(web assets)')
