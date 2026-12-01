from pathlib import Path
root = Path(__file__).resolve().parent
src = root / 'src'
head = (src / '00_head.html').read_text(encoding='utf-8')
js = '\n'.join(p.read_text(encoding='utf-8') for p in sorted(src.glob('*.js')))
wrap = "<script>\ntry {\n"
end = "\n} catch(e) { const box=document.getElementById('error');box.style.display='grid';box.textContent='無法啟動 3D 世界\\n'+e.message;console.error(e); }\n\n</script></body></html>\n"
(root / 'index.html').write_text(head + wrap + js + end, encoding='utf-8')
print('Built index.html')
