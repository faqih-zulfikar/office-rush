// Membangun tema Blogger untuk office-rush.blogspot.com dari index.html.
// Seluruh game ditanam di dalam tema, jadi tidak butuh server atau Supabase.
// Setiap kali index.html berubah: jalankan `node scripts/blogger.mjs`,
// lalu tempel ulang dist/tema-blogger.xml di Blogger > Tema > Edit HTML.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// Versi Blogspot menautkan ke versi PWA (GitHub Pages) yang bisa dipasang dan dimainkan offline.
const PWA = 'https://faqih-zulfikar.github.io/office-rush/';
const src = readFileSync(join(root, 'index.html'), 'utf8');
if (!src.includes('</footer>')) throw new Error('index.html tidak punya </footer> untuk tautan PWA');
const html = src.replace('</footer>',
  `<br><a href="${PWA}" target="_blank" rel="noopener" style="display:inline-block;margin-top:6px;padding:6px 14px;border-radius:12px;background:#f2c94c;color:#2b1d16;font-weight:700;text-decoration:none;min-height:32px">Pasang versi aplikasi (bisa offline) ↗</a></footer>`);

// Halaman game disimpan sebagai string JSON di dalam CDATA. Tanda < di-escape
// agar </script> tidak menutup skrip, dan ]]> dipecah agar CDATA tetap utuh.
const payload = JSON.stringify(html).replace(/</g, '\\u003c').replace(/]]>/g, ']]\\u003e');

const theme = `<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html b:css='false' b:js='false' b:defaultwidgetversion='2' b:layoutsVersion='3' b:responsive='true' expr:dir='data:blog.languageDirection' lang='id' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
<head>
<meta charset='UTF-8'/>
<meta content='width=device-width, initial-scale=1' name='viewport'/>
<meta content='Office Rush: game manajemen waktu bertema kantor pemerintah. Antar berkas dari disposisi Naskah Dinas Elektronik ke Kabag sebelum tenggat habis.' name='description'/>
<title>Office Rush</title>
<b:skin><![CDATA[
body { margin: 0; font-family: system-ui, sans-serif; background: #6e140e; color: #fff; }
#muat { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; text-align: center; font-size: 18px; }
#blogger { display: none; }
]]></b:skin>
</head>
<body>
<div id='muat'>Memuat Office Rush…</div>
<div id='blogger'><b:section id='utama' showaddelement='no'/></div>
<script>
//<![CDATA[
(function () {
  var page = ${payload};
  function tulis() { document.open(); document.write(page); document.close(); }
  if (document.readyState !== 'loading') tulis(); else document.addEventListener('DOMContentLoaded', tulis);
})();
//]]>
</script>
</body>
</html>
`;

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'tema-blogger.xml'), theme);
console.log('dist/tema-blogger.xml siap (' + Math.round(theme.length / 1024) + ' KB)');
