import React, { useEffect } from 'react';
import { Instagram, ArrowUpRight, ArrowRight } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { isValidExternalUrl } from '../lib/utils';
import { SafeImage } from './SafeImage';

export const FocusedPublicLayout: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const { config, isPreviewDraft, isAdminVerified, connectionError, retryConnection } = useSite();
  const { pathname, hash } = useLocation();
  const suffix = isPreviewDraft && isAdminVerified ? '?preview=draft' : '';
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView({ block: 'start' }); return; }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  const brand = config.brand;
  const nav = [
    { to: '/', title: '홈' },
    { to: '/sell', title: '카드 매입' },
    { to: '/sponsors', title: '광고 · 협업' },
  ];

  return (
    <div className="nova-focused min-h-dvh flex flex-col">
      <a href="#main-content" className="nova-skip">본문 바로가기</a>
      {isPreviewDraft && isAdminVerified && <div className="nova-preview-bar">관리자 초안 미리보기 <Link to="/admin">관리자로 돌아가기 <ArrowRight size={13}/></Link></div>}
      {connectionError && <div className="nova-connection" role="status"><span>{connectionError} 문의는 Instagram에서도 가능합니다.</span><button onClick={retryConnection}>다시 시도</button></div>}
      <header className="nova-focus-header">
        <div className="nova-container nova-nav">
          <Link to={'/' + suffix} className="nova-wordmark" aria-label="NOVA 홈">
            <SafeImage src={brand.logoUrl} alt="" className="nova-logo" fallbackTitle="N"/>
            <span>NOVA</span>
          </Link>
          <nav aria-label="주요 메뉴" className="nova-navlinks">
            {nav.map(item => <NavLink key={item.to} to={item.to + suffix} end={item.to === '/'} className={({isActive}) => isActive ? 'is-active' : ''}>{item.title}</NavLink>)}
          </nav>
          {isValidExternalUrl(brand.instagramUrl) && <a className="nova-social-nav" href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="NOVA Instagram"><Instagram size={20}/></a>}
        </div>
      </header>
      <main id="main-content" className="flex-1">{children}</main>
      <footer className="nova-focus-footer">
        <div className="nova-container nova-footer-inner">
          <div><Link to={'/' + suffix} className="nova-wordmark"><span>NOVA</span></Link><p>포켓몬카드 매입 · TCG 브랜드 협업</p></div>
          <div className="nova-footer-links">
            <Link to={'/sell' + suffix}>카드 매입</Link>
            <Link to={'/sponsors' + suffix}>광고 · 협업</Link>
            {isValidExternalUrl(brand.instagramUrl) && <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight size={13}/></a>}
            <Link to={'/legal/privacy' + suffix}>개인정보처리방침</Link><Link to={'/legal/terms' + suffix}>이용 안내</Link>
          </div>
          <div className="nova-footer-end"><span>© {new Date().getFullYear()} NOVA</span>{brand.email && <a href={'mailto:' + brand.email}>{brand.email}</a>}<Link to="/admin">관리자</Link></div>
        </div>
      </footer>
    </div>
  );
};
