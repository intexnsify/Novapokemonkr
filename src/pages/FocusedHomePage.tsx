import React, { useEffect } from 'react';
import { ArrowRight, ArrowUpRight, Camera, CheckCircle2, ClipboardCheck, Layers3, PackageCheck, ShieldCheck, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { trackAnalyticsEvent } from '../lib/analytics';
import { SeoManager } from '../components/SeoManager';
import { SafeImage } from '../components/SafeImage';
import { SponsorBanner } from '../components/SponsorBanner';
import { FocusedCampaignTile } from '../components/FocusedCampaignTile';
import { getInstagramDmUrl } from '../lib/utils';

const categories = [
  { title: 'PSA 등급카드', description: 'PSA·BGS·CGC 등급카드', to: '/sell/psa', image: '/assets/buyback/psa-mario.webp', icon: ShieldCheck },
  { title: '미개봉 박스', description: '한국·일본·영어판 밀봉 제품', to: '/sell/sealed', image: '/src/assets/images/sample_sealed_box_1794892741387.jpg', icon: PackageCheck },
  { title: '싱글 · 일괄 매입', description: '싱글카드, 여러 장, 컬렉션 전체', to: '/sell/singles?type=collection', image: '', icon: Layers3 },
];
const showcaseCards = [
  { title: '마리오 피카츄', number: '294/XY-P', image: '/assets/buyback/psa-mario.webp', source: 'Pika_Ptcg', sourceUrl: 'https://pikaptcg.com/en/collections/all' },
  { title: '레쿠쟈 판초 피카츄', number: '231/XY-P', image: '/assets/buyback/psa-rayquaza.webp', source: 'Amazingtoys.ch', sourceUrl: 'https://amazingtoys.ch/en/Poncho-Wearing-Pikachu-Shiny-Rayquaza-231-XY-P-PSA-10-GEM-MT-Pokemon' },
  { title: '뭉크 피카츄', number: '288/SM-P', image: '/assets/buyback/psa-munch.webp', source: 'magi', sourceUrl: 'https://en.magi.camp/items/1437637548' },
  { title: '블래키 VMAX SA', number: '095/069', image: '/assets/buyback/psa-umbreon.webp', source: 'eBay', sourceUrl: 'https://www.ebay.com/itm/316568646870' },
  { title: '기라티나 V SA', number: '111/100', image: '/assets/buyback/psa-giratina.webp', source: 'eBay', sourceUrl: 'https://www.ebay.com/itm/146876430570' },
];
const steps = [
  { icon: Camera, title: '사진과 연락처 제출', body: '카드 앞·뒷면과 수량을 알려주세요.' },
  { icon: ClipboardCheck, title: '견적 검토', body: '시장 가격과 상태를 확인해 매입 가능 여부를 안내합니다.' },
  { icon: CheckCircle2, title: '조건 확인 후 거래', body: '최종 제안과 거래 방식을 확인한 뒤 진행합니다.' },
];

export const FocusedHomePage: React.FC = () => {
  const { config, sponsors, isPreviewDraft, isAdminVerified } = useSite();
  const suffix = isPreviewDraft && isAdminVerified ? '?preview=draft' : '';
  const addPreview = (url: string) => suffix ? url + (url.includes('?') ? '&preview=draft' : suffix) : url;
  const dmUrl = getInstagramDmUrl(config.brand.instagramUrl);
  const banners = sponsors.filter(s => s.placement === 'home_banner' && s.isSponsored).slice(0, 2);
  const otherCampaigns = sponsors.filter(s => !banners.some(b=>b.id===s.id));
  useEffect(() => { void trackAnalyticsEvent('page_view', '/'); }, []);
  const click = (targetId: string) => void trackAnalyticsEvent('action_click','/',{targetType:'home_cta',targetId});
  return <>
    <SeoManager title="포켓몬카드 매입 · 광고 및 브랜드 협업" description="NOVA에서 PSA 등급카드, 싱글카드, 미개봉 박스와 컬렉션 매입 견적을 신청하세요. TCG 브랜드 광고 및 콘텐츠 협업 문의." />
    <section className="nova-hero nova-showcase">
      <div className="nova-container">
        <div className="nova-showcase-head">
          <div>
            <h1>고가 PSA 등급카드 매입</h1>
            <p>희귀 프로모부터 인기 스페셜 아트까지, 컬렉션의 가치를 확인해 보세요.</p>
          </div>
          <div className="nova-showcase-actions">
            <Link className="nova-btn nova-btn-light" onClick={() => click('buyback')} to={addPreview('/sell/psa')}>매입 견적 신청 <ArrowRight size={20}/></Link>
            {dmUrl && <a className="nova-btn nova-btn-outline-light" href={dmUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackAnalyticsEvent('dm_click','/',{targetType:'buyback_dm'})}><Instagram size={18}/> Instagram 문의</a>}
          </div>
        </div>
        <ul className="nova-showcase-cards" aria-label="PSA 등급카드 매입 가능 품목 예시" tabIndex={0}>
          {showcaseCards.map(card => <li key={card.number} className="nova-showcase-card">
            <img src={card.image} alt={card.title + ' PSA 10 등급카드 예시'} width={180} height={300} decoding="async" />
            <div className="nova-showcase-card-caption"><h2>{card.title}</h2><p>{card.number} · PSA 10</p></div>
          </li>)}
        </ul>
        <p className="nova-showcase-note">매입 가능 품목 예시입니다. NOVA 보유 재고나 판매 상품을 의미하지 않습니다. 인증번호·바코드는 비공개 처리했습니다.</p>
        <details className="nova-showcase-sources"><summary>사진 출처</summary><ul>{showcaseCards.map(card => <li key={card.number}>{card.title}: <a href={card.sourceUrl} target="_blank" rel="noopener noreferrer">{card.source}</a></li>)}</ul></details>
      </div>
    </section>
    <section className="nova-container nova-section">
      <div className="nova-section-head"><div><p className="nova-overline">BUYBACK</p><h2>어떤 카드를 판매하시나요?</h2><p>품목에 맞춰 매입 견적을 신청하세요.</p></div><Link className="nova-text-link" to={addPreview('/sell')} onClick={() => click('buyback_categories')}>전체 매입 신청 <ArrowRight size={17}/></Link></div>
      <div className="nova-category-grid">
        {categories.map(c => <Link className="nova-category" to={addPreview(c.to)} key={c.title} onClick={() => click(c.to)}>
          {c.image ? <SafeImage src={c.image} alt="" className={`nova-category-image${c.to === '/sell/psa' ? ' nova-category-image-psa' : ''}`} loading="lazy"/> : <div className="nova-category-art"><Layers3 size={72} strokeWidth={1.15}/></div>}
          <div className="nova-category-body"><div><h3>{c.title}</h3><p>{c.description}</p></div><ArrowUpRight size={21}/></div>
        </Link>)}
      </div>
      <div className="nova-steps">
        {steps.map((step,i) => <div key={step.title} className="nova-step"><span className="nova-step-icon"><step.icon size={25} strokeWidth={1.7}/></span><div><p className="nova-step-index">STEP 0{i+1}</p><h3>{step.title}</h3><p>{step.body}</p></div></div>)}
      </div>
    </section>
    {sponsors.length > 0 && <section className="nova-container nova-section nova-campaigns"><div className="nova-section-head"><div><h2>브랜드 캠페인</h2><p>광고 및 협찬 콘텐츠</p></div><Link className="nova-text-link" to={addPreview('/sponsors')}>협업 안내 <ArrowRight size={17}/></Link></div><div className="grid gap-4">{banners.map(s => <SponsorBanner key={s.id} sponsor={s} placement="home_banner" path="/" variant="home_campaign" previewSuffix={suffix}/>)}</div>{otherCampaigns.length>0&&<div className="nova-campaign-grid mt-4">{otherCampaigns.map(s=><FocusedCampaignTile key={s.id} sponsor={s} ended={false} path="/"/>)}</div>}</section>}
    <section className="nova-media-strip">
      <div className="nova-container nova-media-grid"><div><p className="nova-overline">NOVA MEDIA</p><h2>브랜드와 컬렉터를<br/>연결합니다.</h2><p>TCG에 관심 있는 사람들에게 브랜드의 이야기를 전합니다. 릴스, 콘텐츠 제작, 장기 파트너십을 함께 기획하세요.</p></div><div className="nova-media-links"><Link className="nova-btn nova-btn-dark" to={addPreview('/sponsors')} onClick={() => click('brand_partnership')}>광고 · 협업 안내 <ArrowRight size={20}/></Link>{config.brand.instagramUrl && <a className="nova-text-link" href={config.brand.instagramUrl} target="_blank" rel="noopener noreferrer">NOVA Instagram에서 콘텐츠 보기 <ArrowUpRight size={16}/></a>}</div></div>
    </section>
  </>;
};
