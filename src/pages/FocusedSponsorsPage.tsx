import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Clapperboard, Copy, Instagram, Mail, Megaphone, UsersRound } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { trackAnalyticsEvent } from '../lib/analytics';
import { getGmailComposeUrl, getInstagramDmUrl, isValidExternalUrl, copyToClipboardSafe } from '../lib/utils';
import { SeoManager } from '../components/SeoManager';
import { SafeImage } from '../components/SafeImage';
import { FocusedCampaignTile } from '../components/FocusedCampaignTile';

const services = [
 {icon: Clapperboard, title: 'Instagram Reels', body: '제품과 서비스의 특성을 살린 숏폼 광고 기획 · 제작 · 게시.'},
 {icon: UsersRound, title: '장기 브랜드 파트너십', body: '정기 콘텐츠와 캠페인으로 브랜드를 반복적으로 소개.'},
 {icon: CalendarDays, title: 'TCG 행사 홍보', body: '카드쇼, 팝업, 대회 등 행사 목적에 맞춘 홍보 콘텐츠.'},
 {icon: Megaphone, title: '통합 캠페인', body: '릴스, 스토리, 사이트 캠페인 등 채널을 조합한 맞춤 제안.'},
];
const formats = ['Instagram Reels', '장기 브랜드 파트너십', 'TCG 행사 홍보', '통합 캠페인', '기타 협업'];

export const FocusedSponsorsPage: React.FC = () => {
  const { config, sponsors, endedSponsors } = useSite();
  const email = config.brand.email || 'Jwkim9633@gmail.com';
  const dm = getInstagramDmUrl(config.brand.instagramUrl);
  const [company,setCompany] = useState('');
  const [format,setFormat] = useState(formats[0]);
  const [date,setDate] = useState('');
  const [details,setDetails] = useState('');
  const [copied,setCopied] = useState(false);
  const [copyError,setCopyError] = useState(false);
  useEffect(() => { void trackAnalyticsEvent('page_view','/sponsors'); }, []);
  const subject = '[NOVA 광고 · 협업 문의] ' + (company.trim() || '브랜드 문의');
  const body = '안녕하세요 NOVA,\n\n브랜드/업체: '+company.trim()+'\n희망 협업: '+format+'\n희망 일정: '+(date.trim()||'협의')+'\n문의 내용: '+details.trim()+'\n\n감사합니다.';
  const ready = Boolean(company.trim() && details.trim());
  const track = (kind: string) => void trackAnalyticsEvent(kind === 'dm' ? 'dm_click' : 'email_click','/sponsors',{targetType:'ad_inquiry_'+kind});
  const active = sponsors;
  const history = endedSponsors.slice(0,9);
  return <>
    <SeoManager title="광고 · 브랜드 협업" description="NOVA Pokémon TCG 광고, Instagram 릴스 제작, 장기 파트너십 및 카드쇼 홍보 문의."/>
    <section className="nova-media-hero"><div className="nova-container nova-media-hero-grid">
      <div><p className="nova-kicker"><span/> NOVA MEDIA</p><h1>컬렉터의 관심을<br/>브랜드의 기회로<span>.</span></h1><p className="nova-hero-copy">TCG에 관심 있는 커뮤니티를 위한 콘텐츠.<br/>NOVA와 함께 브랜드 캠페인을 기획하세요.</p><a href="#inquiry" className="nova-btn nova-btn-light">협업 제안하기 <ArrowRight size={20}/></a></div>
      <div className="nova-media-profile">
        <div className="nova-media-avatar"><SafeImage src={config.brand.logoUrl} alt="NOVA" fallbackTitle="NOVA" className="w-full h-full object-cover"/></div>
        <h2>NOVA Pokémon KR</h2><p>@novapokemonkr</p>
        <div className="nova-media-profile-rule"/>
        <p>포켓몬카드 · TCG 콘텐츠</p>
        <div className="text-3xl font-semibold text-white mt-4">약 2.1만</div><p className="nova-media-profile-note">Instagram 팔로워 · 2026년 12월 운영 기록 기준</p>
        {isValidExternalUrl(config.brand.instagramUrl) && <a href={config.brand.instagramUrl} target="_blank" rel="noopener noreferrer" className="nova-btn nova-btn-outline-light"><Instagram size={18}/> 실제 콘텐츠 보기 <ArrowUpRight size={16}/></a>}
        <p className="nova-media-profile-note">최신 채널 지표 및 캠페인 자료는 협업 문의 시 확인할 수 있습니다.</p>
      </div>
    </div></section>
    <section className="nova-container nova-section"><div className="nova-section-head"><div><p className="nova-overline">SERVICES</p><h2>협업 방식</h2><p>목표, 일정, 제작 범위에 맞춰 제안합니다.</p></div></div>
      <div className="nova-service-grid">{services.map(s => <div className="nova-service" key={s.title}><s.icon size={30} strokeWidth={1.5}/><h3>{s.title}</h3><p>{s.body}</p></div>)}</div>
    </section>
    {(active.length > 0 || history.length > 0) && <section className="nova-container nova-section nova-campaigns"><div className="nova-section-head"><div><p className="nova-overline">PORTFOLIO</p><h2>브랜드 캠페인</h2><p>공개된 협업 및 파트너 기록</p></div></div><div className="nova-campaign-grid">{active.map(s => <FocusedCampaignTile key={s.id} sponsor={s} ended={false}/>)}{history.map(s => <FocusedCampaignTile key={s.id} sponsor={s} ended={true}/>)}</div></section>}
    <section className="nova-inquiry-section" id="inquiry"><div className="nova-container nova-inquiry-grid">
      <div><p className="nova-overline">CONTACT</p><h2>함께할 브랜드를<br/>기다립니다.</h2><p>브랜드와 희망 협업 내용을 알려주시면 구체적인 방향과 견적을 협의할 수 있습니다.</p>
      <div className="nova-contact-links"><a href={'mailto:'+email+'?subject='+encodeURIComponent('[NOVA 광고 · 협업 문의]')} onClick={() => track('email')}><Mail size={19}/>{email}<ArrowUpRight size={15}/></a>{dm && <a href={dm} target="_blank" rel="noopener noreferrer" onClick={() => track('dm')}><Instagram size={19}/> Instagram DM <ArrowUpRight size={15}/></a>}</div></div>
      <form className="nova-form-card" onSubmit={e => { e.preventDefault(); if (ready) { track('gmail'); window.open(getGmailComposeUrl(email,subject,body),'_blank','noopener,noreferrer'); } }}>
        <h3>협업 문의 작성</h3><p className="nova-form-hint">작성한 내용은 이메일 초안으로 열립니다. 전송해야 문의가 접수됩니다.</p>
        <label htmlFor="ad-brand">브랜드 / 업체명 <span>*</span></label><input required id="ad-brand" maxLength={100} value={company} onChange={e=>setCompany(e.target.value)} placeholder="업체 이름"/>
        <label htmlFor="ad-format">희망 협업</label><select id="ad-format" value={format} onChange={e=>setFormat(e.target.value)}>{formats.map(x=><option key={x}>{x}</option>)}</select>
        <label htmlFor="ad-date">희망 일정 (선택)</label><input id="ad-date" maxLength={100} value={date} onChange={e=>setDate(e.target.value)} placeholder="예: 1월 중"/>
        <label htmlFor="ad-detail">문의 내용 <span>*</span></label><textarea required id="ad-detail" maxLength={1500} rows={4} value={details} onChange={e=>setDetails(e.target.value)} placeholder="캠페인 목표, 제품·서비스, 예상 일정 등"/>
        <button className="nova-btn nova-btn-dark w-full" type="submit" disabled={!ready}>Gmail에서 문의 작성 <ArrowRight size={18}/></button>
        <div className="nova-form-actions"><a className={'nova-btn nova-btn-secondary'+(!ready?' is-disabled':'')} aria-disabled={!ready} href={ready?'mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body):undefined} onClick={e=>{if(!ready){e.preventDefault();return;}track('email');}}>메일 앱에서 열기</a><button type="button" className="nova-btn nova-btn-secondary" disabled={!ready} onClick={async()=>{const ok=await copyToClipboardSafe(body);setCopied(ok);setCopyError(!ok);if(ok) void trackAnalyticsEvent('action_click','/sponsors',{targetType:'ad_inquiry_copy'});}}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?'복사 완료':'문의 내용 복사'}</button></div>
        {copyError&&<p role="status" className="nova-form-hint">자동 복사를 지원하지 않는 환경입니다. Gmail 또는 메일 앱에서 작성해 주세요.</p>}
      </form>
    </div></section>
  </>;
};
