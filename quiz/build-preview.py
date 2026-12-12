from pathlib import Path
p=Path(__file__).parent
head=(p/'preview-shell.html').read_text();scripts=['window.DOKU_QUIZ_BANK='+ (p/'quiz-bank.json').read_text()+';', (p/'engine.js').read_text(),(p/'observe3d.js').read_text(),(p/'ui.js').read_text()];(p/'quiz-preview.html').write_text(head+''.join('<script>'+x.replace('</script','<\\/script')+'</script>' for x in scripts)+'</html>')
