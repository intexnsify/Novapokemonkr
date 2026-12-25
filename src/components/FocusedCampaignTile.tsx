import React, { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { trackAnalyticsEvent, trackSponsorImpressionOnce } from '../lib/analytics';
import { isValidExternalUrl } from '../lib/utils';
import { SafeImage } from './SafeImage';
import { Sponsor } from '../types/nova';

export function FocusedCampaignTile({ sponsor, ended, path = "/sponsors" }: { sponsor: Sponsor; ended: boolean; path?: string }) {
  const { sponsorMeta } = useSite();
  const meta = sponsorMeta[sponsor.id];
  const ref = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ended || !ref.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { trackSponsorImpressionOnce(sponsor.id,sponsor.name,path === '/' ? 'home_partners' : 'sponsors_page',path); observer.disconnect(); } }, { threshold: .35 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [sponsor.id, sponsor.name, ended, path]);
  const src = sponsor.desktopBannerUrl || sponsor.mobileBannerUrl || sponsor.logoUrl;
  const url = isValidExternalUrl(sponsor.url) ? sponsor.url : '';
  return <div ref={ref} className="nova-campaign-tile">
    {src && <SafeImage src={src} alt={sponsor.name} className="nova-campaign-image" loading="lazy"/>}
    <div className="nova-campaign-body">
      <p className="nova-overline">{ended ? '지난 협업' : sponsor.isSponsored ? '광고 · 협찬' : '파트너'}</p>
      <h3>{sponsor.name}</h3>{meta?.campaignName && <p>{meta.campaignName}</p>}{sponsor.description && <p>{sponsor.description}</p>}
      {url && <a className="nova-text-link" href={url} target="_blank" rel="noopener noreferrer" onClick={() => !ended && trackAnalyticsEvent('sponsor_click',path,{targetType:path === '/' ? 'home_partners' : 'sponsors_page',targetId:sponsor.id,targetLabel:sponsor.name})}>공식 사이트 <ArrowUpRight size={15}/></a>}
    </div>
  </div>;
}

