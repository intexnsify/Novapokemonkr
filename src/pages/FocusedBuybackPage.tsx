import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Camera, CheckCircle2, ArrowRight, ArrowLeft, ImagePlus, Lock, Instagram, X, AlertCircle } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { uploadBuybackPhoto, validateImageFile } from '../lib/storage';
import { generateSafeId, getInstagramDmUrl } from '../lib/utils';
import { trackAnalyticsEvent } from '../lib/analytics';
import { useSite } from '../context/SiteContext';
import { SeoManager } from '../components/SeoManager';
import { pages } from '../seo/catalog.js';
import { isNonProductionPreview } from '../lib/previewMode';

const TYPES = ['등급카드', '미개봉 박스', '싱글카드', '컬렉션 일괄'] as const;
type BuybackCategory = typeof TYPES[number];
type Lang = '한국어' | '일본어' | '영어' | '기타';
const MAX_PHOTOS = 4; // Existing Firestore schema limit.
const COOLDOWN_KEY = 'nova_sell_cooldown_until';

type Photo = { file: File; id: string; url: string };

const faqs = [
  ['어떤 상품을 매입하나요?', 'PSA 등급카드, 미개봉 박스, 싱글카드 및 컬렉션을 검토합니다. 품목·수량·상태에 따라 매입 가능 여부는 달라질 수 있습니다.'],
  ['매입 가격은 어떻게 결정되나요?', '최근 확인 가능한 거래 가격, 카드의 상태, 언어, 등급과 수요 등을 함께 검토해 개별 견적을 제안합니다.'],
  ['견적을 받으면 반드시 판매해야 하나요?', '아닙니다. 제안 금액과 거래 조건을 확인한 뒤 거래 여부를 결정하실 수 있습니다.'],
  ['사진을 첨부하기 어렵다면?', '상품명과 상태를 상세히 작성해 제출하거나 공식 Instagram DM으로 사진을 보내 주세요. 여러 장은 컬렉션 전체와 대표 카드가 보이게 촬영하면 도움이 됩니다.'],
  ['택배 또는 직거래가 가능한가요?', '가능한 거래 방식은 개별 협의합니다. 발송이나 지급 전에 담당자와 금액 및 거래 조건을 확인해 주세요.'],
];
function initialCategory(path: string, search: string): BuybackCategory {
  if (new URLSearchParams(search).get('type') === 'collection') return '컬렉션 일괄';
  if (path.endsWith('/psa')) return '등급카드';
  if (path.endsWith('/sealed')) return '미개봉 박스';
  if (path.endsWith('/singles')) return '싱글카드';
  return '등급카드';
}
function getCooldownSeconds(): number {
  try { return Math.max(0, Math.ceil((Number(localStorage.getItem(COOLDOWN_KEY) || 0) - Date.now())/1000)); } catch { return 0; }
}

export const FocusedBuybackPage: React.FC = () => {
  const location = useLocation();
  const pathname=location.pathname.replace(/\/$/,'') || '/sell';
  const search=location.search;
  const { config, isPreviewDraft, isAdminVerified } = useSite();
  const suffix = isPreviewDraft && isAdminVerified ? '?preview=draft' : '';
  const isPreview = isNonProductionPreview();
  const dm = getInstagramDmUrl(config.brand.instagramUrl);
  const [category,setCategory] = useState<BuybackCategory>(() => initialCategory(pathname,search));
  const [photos,setPhotos] = useState<Photo[]>([]);
  const photosRef = useRef<Photo[]>([]);
  const [name,setName] = useState('');
  const [language,setLanguage] = useState<Lang>('기타');
  const [condition,setCondition] = useState('');
  const [quantity,setQuantity] = useState('1');
  const [price,setPrice] = useState('');
  const [contact,setContact] = useState('');
  const [notes,setNotes] = useState('');
  const [agree,setAgree] = useState(false);
  const [trap,setTrap] = useState('');
  const [sending,setSending] = useState(false);
  const inFlight = useRef(false);
  const [status,setStatus] = useState('');
  const [error,setError] = useState('');
  const [result,setResult] = useState('');
  const [seconds,setSeconds] = useState(getCooldownSeconds);
  const attemptId = useRef(generateSafeId('buyback'));
  const uploaded = useRef<Record<string,string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setCategory(initialCategory(pathname,search)); void trackAnalyticsEvent('page_view',pathname); },[pathname,search]);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds(getCooldownSeconds()),1000);
    return () => window.clearInterval(timer);
  },[]);
  useEffect(() => () => photosRef.current.forEach(p=>URL.revokeObjectURL(p.url)),[]);
  useEffect(() => { if (error || result) summaryRef.current?.focus(); },[error,result]);

  const changeFiles = (files: FileList | null) => {
    if (inFlight.current || !files) return;
    setError('');
    if (photosRef.current.length + files.length > MAX_PHOTOS) {setError('사진은 최대 4장까지 첨부할 수 있습니다.'); return;}
    const list = Array.from(files);
    for (const f of list) {
      const err = !['image/jpeg','image/png','image/webp','image/heic','image/heif'].includes(f.type) ? 'JPG, PNG, WEBP 또는 HEIC 이미지 파일을 선택해 주세요.' : validateImageFile(f);
      if (err) {setError(err); return;}
    }
    const next = [...photosRef.current, ...list.map(file=>({file, id:generateSafeId('photo'), url:URL.createObjectURL(file)}))];
    photosRef.current=next; setPhotos(next);
  };
  const removePhoto = (id: string) => {
    if (inFlight.current) return;
    const removed=photosRef.current.find(p=>p.id===id);
    if (removed) URL.revokeObjectURL(removed.url);
    const next=photosRef.current.filter(p=>p.id!==id);
    photosRef.current=next; setPhotos(next);
  };
  const clearForm = () => {
    photosRef.current.forEach(p=>URL.revokeObjectURL(p.url));
    photosRef.current=[];setPhotos([]);setName('');setCondition('');setQuantity('1');setPrice('');setContact('');setNotes('');setAgree(false);setStatus('');setError('');setResult('');attemptId.current=generateSafeId('buyback');uploaded.current={};
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    setError('');setResult('');
    if (trap) {setError('신청을 처리하지 못했습니다. 공식 Instagram으로 문의해 주세요.');return;}
    if (!agree || !contact.trim()) {setError('견적 회신을 위한 연락처와 개인정보 수집 동의가 필요합니다.');return;}
    if (!photos.length && name.trim().length < 2) {setError('사진을 첨부하거나 상품명을 자세히 입력해 주세요.');return;}
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 9999) {setError('수량은 1~9,999 사이의 정수로 입력해 주세요.');return;}
    if (!isPreview && seconds > 0) {setError('연속 접수를 방지하기 위해 잠시 후 다시 시도해 주세요.');return;}
    if (isPreview) {
      setResult('PREVIEW');
      return;
    }
    inFlight.current=true; setSending(true);setStatus('신청 내용을 확인하고 있습니다.');
    try {
      const id=attemptId.current;
      const photoUrls:string[]=[];
      for (let i=0;i<photos.length;i++) {
        const photo=photos[i];
        setStatus(`사진 업로드 중 (${i+1}/${photos.length})`);
        if(!uploaded.current[photo.id]) uploaded.current[photo.id]=await uploadBuybackPhoto(id,photo.file,i);
        photoUrls.push(uploaded.current[photo.id]);
      }
      setStatus('매입 신청을 접수하고 있습니다.');
      await setDoc(doc(db,'buyback_requests',id),{
        cardName: `[${category}] ${name.trim() || '사진으로 확인 요청'}`.slice(0,140),
        language,
        condition:condition.trim().slice(0,100)||'상태 확인 요청',
        desiredPrice:price.trim().slice(0,80), quantity:qty, notes:notes.trim().slice(0,2000),
        contact:contact.trim().slice(0,140),photoUrls,status:'신규',offerPrice:'',adminMemo:'',
        createdAt:serverTimestamp(),updatedAt:serverTimestamp(),
      });
      void trackAnalyticsEvent('action_click',pathname,{targetType:'buyback_submit_success'});
      try { localStorage.setItem(COOLDOWN_KEY,String(Date.now()+60000));setSeconds(60); } catch { /* submission already succeeded */ }
      setResult(id);setStatus('');
    } catch (_) {
      setError('접수에 실패했습니다. 입력 내용은 그대로 유지되어 있습니다. 다시 시도하거나 Instagram DM으로 문의해 주세요.');
      setStatus('');
    } finally { inFlight.current=false;setSending(false); }
  };

  const meta=pages[pathname as keyof typeof pages] || pages['/sell'];
  return <>
    <SeoManager title={meta[0]} description={meta[1]}/>
    <section className="nova-buyback-header"><div className="nova-container"><Link to={'/'+suffix} className="nova-back"><ArrowLeft size={16}/> 홈</Link><p className="nova-overline">BUYBACK</p><h1>카드 매입 견적 신청</h1><p>판매할 카드의 사진과 연락처를 남겨주세요. NOVA가 확인 후 거래 가능 여부와 견적을 안내합니다.</p></div></section>
    <section className="nova-container nova-buyback-grid">
      <div className="nova-buyback-main">
        {isPreview && <div className="nova-form-notice">미리보기 모드입니다. 입력 테스트는 가능하지만 실제 매입 신청이나 사진은 저장되지 않습니다.</div>}
        {result ? <div ref={summaryRef} tabIndex={-1} className="nova-form-card nova-success" role="status"><CheckCircle2 size={48} strokeWidth={1.6}/><h2>{result==='PREVIEW'?'입력 테스트 완료':'매입 신청이 접수되었습니다'}</h2><p>{result==='PREVIEW'?'실제 신청은 공개 사이트에서 진행됩니다.':'남겨주신 연락처로 안내해 드리겠습니다. 견적을 확인한 뒤 거래를 결정할 수 있습니다.'}</p>{result!=='PREVIEW'&&<p className="nova-reference">접수 번호: {result}</p>}<button className="nova-btn nova-btn-dark" onClick={clearForm}>새 매입 신청 <ArrowRight size={18}/></button>{dm&&<a className="nova-text-link" href={dm} target="_blank" rel="noopener noreferrer"><Instagram size={18}/> Instagram으로 문의</a>}</div>:
        <form ref={formRef} className="nova-form-card nova-buyback-form" onSubmit={handleSubmit} id="quote">
          <div className="nova-form-heading"><h2>어떤 상품을 판매하시나요?</h2><p>해당하는 품목을 선택해 주세요.</p></div>
          <fieldset className="nova-type-grid"><legend className="sr-only">매입 품목</legend>{TYPES.map(t=><label key={t} className={'nova-type-option'+(category===t?' selected':'')}><input type="radio" name="type" checked={category===t} onChange={()=>setCategory(t)} disabled={sending}/><span>{t}</span>{category===t&&<CheckCircle2 size={17}/>}</label>)}</fieldset>
          <div className="nova-form-heading"><h2>상품 사진 및 정보</h2><p>사진을 먼저 첨부해 주세요. 이름을 모르는 카드도 견적을 요청할 수 있습니다.</p></div>
          <div className="nova-photo-upload">
            <label className="nova-dropzone"><ImagePlus size={29} strokeWidth={1.6}/><strong>상품 사진 추가</strong><span>최대 {MAX_PHOTOS}장 · 각 5MB 이하</span><input type="file" aria-label="상품 사진 추가" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple disabled={sending} onChange={e=>{changeFiles(e.target.files);e.target.value='';}}/></label>
            {photos.length>0&&<div className="nova-photo-grid">{photos.map((p,i)=><div key={p.id} className="nova-photo-preview"><img src={p.url} alt={'첨부 사진 '+(i+1)}/><button type="button" aria-label={'사진 '+(i+1)+' 삭제'} disabled={sending} onClick={()=>removePhoto(p.id)}><X size={18}/></button></div>)}</div>}
            <p className="nova-form-hint"><Camera size={15}/> 앞·뒷면 및 등급 라벨을 읽을 수 있도록 촬영해 주세요. 컬렉션은 전체 사진도 첨부할 수 있습니다.</p>
          </div>
          <label htmlFor="buy-name">상품명 / 컬렉션 설명 {photos.length===0?<span>*</span>:<small>(선택)</small>}</label>
          <input id="buy-name" value={name} maxLength={120} required={photos.length===0} disabled={sending} onChange={e=>setName(e.target.value)} placeholder="예: 일본어판 PSA 10 피카츄 5장"/>
          <div className="nova-form-columns">
            <div><label htmlFor="buy-language">언어</label><select id="buy-language" value={language} disabled={sending} onChange={e=>setLanguage(e.target.value as Lang)}><option value="기타">혼합 / 잘 모르겠어요</option><option>한국어</option><option>일본어</option><option>영어</option></select></div>
            <div><label htmlFor="buy-quantity">수량 <span>*</span></label><input id="buy-quantity" type="number" min={1} max={9999} step={1} required value={quantity} disabled={sending} onChange={e=>setQuantity(e.target.value)} inputMode="numeric"/></div>
          </div>
          <label htmlFor="buy-condition">등급 / 상태 <small>(선택)</small></label><input id="buy-condition" value={condition} maxLength={100} disabled={sending} onChange={e=>setCondition(e.target.value)} placeholder="예: PSA 10, 미개봉, 미세 백화"/>
          <label htmlFor="buy-price">희망 판매가 <small>(선택)</small></label><input id="buy-price" value={price} maxLength={80} disabled={sending} onChange={e=>setPrice(e.target.value)} placeholder="예: 200,000원 또는 제안 희망"/>
          <label htmlFor="buy-notes">추가 설명 <small>(선택)</small></label><textarea id="buy-notes" value={notes} maxLength={2000} disabled={sending} rows={3} onChange={e=>setNotes(e.target.value)} placeholder="거래 희망 방식, 하자, 제품 목록 등"/>
          <div className="nova-form-heading"><h2>견적 받을 연락처</h2><p>회신이 가능한 Instagram ID 또는 이메일·전화번호를 남겨주세요.</p></div>
          <label htmlFor="buy-contact">연락처 <span>*</span></label><input id="buy-contact" value={contact} required maxLength={140} disabled={sending} autoComplete="off" onChange={e=>setContact(e.target.value)} placeholder="@Instagram 또는 연락처"/>
          <div className="nova-honeypot" aria-hidden="true"><label htmlFor="website-confirm">웹사이트 (비워 주세요)</label><input id="website-confirm" tabIndex={-1} autoComplete="off" value={trap} onChange={e=>setTrap(e.target.value)}/></div>
          <label className="nova-consent"><input required type="checkbox" checked={agree} disabled={sending} onChange={e=>setAgree(e.target.checked)}/><span>매입 견적 검토 및 회신을 위한 연락처·상품 정보·사진 수집에 동의합니다. <Link to={'/legal/privacy'+suffix} target="_blank">개인정보 안내</Link></span></label>
          {error&&<div ref={summaryRef} tabIndex={-1} className="nova-form-error" role="alert"><AlertCircle size={18}/><span>{error}</span></div>}
          <button type="submit" className="nova-btn nova-btn-dark w-full" disabled={sending||(!isPreview&&seconds>0)}>{sending?status:(!isPreview&&seconds>0)?`${seconds}초 후 다시 신청 가능`:'무료 매입 견적 신청하기'} {!sending&&<ArrowRight size={20}/>}</button>
          {sending&&<p role="status" aria-live="polite" className="nova-form-hint">{status}</p>}
          <p className="nova-form-hint"><Lock size={14}/> 제출 정보는 견적 검토 목적에만 사용됩니다.</p>
        </form>}
      </div>
      <aside className="nova-buyback-aside">
        <div className="nova-aside-card"><h2>매입 절차</h2><ol><li><span>1</span><div><strong>견적 신청</strong><p>사진 및 연락처 제출</p></div></li><li><span>2</span><div><strong>검토 및 회신</strong><p>가격 및 상품 상태 확인</p></div></li><li><span>3</span><div><strong>거래 조건 협의</strong><p>조건 확인 후 거래 진행</p></div></li></ol></div>
        {dm&&<div className="nova-aside-card nova-aside-dark"><h2>사진이 더 많으신가요?</h2><p>대량 매입 또는 컬렉션 전체 문의는 Instagram DM을 이용해 주세요.</p><a href={dm} target="_blank" rel="noopener noreferrer" className="nova-btn nova-btn-light" onClick={()=>trackAnalyticsEvent('dm_click',pathname,{targetType:'buyback_dm'})}><Instagram size={18}/> Instagram 문의 <ArrowRight size={17}/></a></div>}
        <div className="nova-aside-card"><h2>자주 묻는 질문</h2>{faqs.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </aside>
    </section>
  </>;
};
