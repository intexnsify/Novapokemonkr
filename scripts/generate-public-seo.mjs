import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pages, origin } from '../src/seo/catalog.js';

const publicPaths=['/','/sell','/sell/psa','/sell/singles','/sell/sealed','/sponsors'];
const preview=Boolean(process.env.CONTEXT && process.env.CONTEXT!=='production');
const template=await readFile('dist/index.html','utf8');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canonical=path=>origin+path;
const nav='<nav aria-label="주요 메뉴">'+publicPaths.map(p=>'<a href="'+p+'">'+esc(p==='/'?'홈':p==='/sponsors'?'광고 · 협업':pages[p][0])+'</a>').join(' · ')+'</nav>';
for (const path of publicPaths) {
  const [title,desc]=pages[path];
  const head='<link rel="canonical" href="'+esc(canonical(path))+'">'+(preview?'<meta name="robots" content="noindex,nofollow">':'')+(process.env.GOOGLE_SITE_VERIFICATION?'<meta name="google-site-verification" content="'+esc(process.env.GOOGLE_SITE_VERIFICATION)+'">':'');
  const text=path.startsWith('/sell')?'<p>사진 또는 상품 정보와 연락처 제출 → 상태 및 견적 검토 → 조건 확인 후 거래</p>':path==='/sponsors'?'<p>Instagram 릴스, 장기 브랜드 협업, TCG 행사 홍보 및 통합 캠페인 문의.</p>':'<p>등급카드, 미개봉 박스, 싱글카드와 컬렉션 매입. TCG 광고 및 콘텐츠 협업.</p>';
  const body='<main style="max-width:70rem;margin:auto;padding:3rem 1rem;font-family:sans-serif"><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p>'+text+nav+'<p>JavaScript를 사용하면 매입 및 협업 문의 화면을 이용할 수 있습니다.</p></main>';
  const html=template.replace(/<title>.*?<\/title>/s,()=>'<title>'+esc(title)+' | NOVA</title>').replace(/(<meta\s+(?:name|property)="(?:description|og:description|twitter:description)"\s+content=")[^"]*/g,(_,p)=>p+esc(desc)).replace(/(<meta\s+(?:name|property)="(?:og:title|twitter:title)"\s+content=")[^"]*/g,(_,p)=>p+esc(title)+' | NOVA').replace('</head>',()=>head+'</head>').replace('<div id="root"></div>',()=>'<div id="root">'+body+'</div>');
  const dir=join('dist',path.slice(1));await mkdir(dir,{recursive:true});await writeFile(join(dir,'index.html'),html);
}
await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+publicPaths.map(p=>'<url><loc>'+esc(canonical(p))+'</loc></url>').join('')+'</urlset>');
await writeFile('dist/robots.txt',preview?'User-agent: *\nDisallow: /\n':'User-agent: *\nDisallow: /admin\nSitemap: '+origin+'/sitemap.xml\n');
if(preview) await writeFile('dist/_headers','/*\n  X-Robots-Tag: noindex, nofollow\n');
console.log('Generated static public SEO pages:',publicPaths.length);
