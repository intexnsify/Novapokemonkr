import React from 'react';
import { ArrowRight, Inbox, Megaphone, BarChart3, CheckCircle2 } from 'lucide-react';
import { useAdmin } from './AdminContext';
import { getKSTDateKey, toDateSafe, formatKST } from '../../lib/utils';

export function FocusedDashboard() {
  const { buybacks,sponsors,analyticsEvents,setActiveMenu }=useAdmin();
  const today=getKSTDateKey();
  const from=getKSTDateKey(new Date(Date.now()-6*86400000));
  const recent=analyticsEvents.filter(e=>e.dateKey>=from && e.dateKey<=today);
  const active=sponsors.filter(s=>s.visibilityState==='published'&&(!toDateSafe(s.startAt)||toDateSafe(s.startAt)!.getTime()<=Date.now())&&(!toDateSafe(s.endAt)||toDateSafe(s.endAt)!.getTime()>=Date.now()));
  const pending=buybacks.filter(b=>['신규','검토 중','가격 제안'].includes(b.status));
  const done=buybacks.filter(b=>b.status==='거래 완료');
  const adClicks=recent.filter(e=>e.targetType?.startsWith('ad_inquiry_')&&(e.eventType==='email_click'||e.eventType==='dm_click')).length;
  const buybackClicks=recent.filter(e=>e.targetType==='buyback_submit_success').length;
  const cards=[
    {label:'검토할 매입 신청',value:pending.length,icon:Inbox,menu:'buybacks' as const},
    {label:'거래 완료 (전체)',value:done.length,icon:CheckCircle2,menu:'buybacks' as const},
    {label:'공개 광고 기간 내 캠페인',value:active.length,icon:Megaphone,menu:'sponsors' as const},
    {label:'광고 문의 버튼 클릭 (7일)',value:adClicks,icon:BarChart3,menu:'analytics' as const},
  ];
  const latest=[...pending].sort((a,b)=>(toDateSafe(b.createdAt)?.getTime()||0)-(toDateSafe(a.createdAt)?.getTime()||0)).slice(0,6);
  return <div className="space-y-6">
    <header className="border-b border-[#303741] pb-5"><h1 className="text-2xl font-semibold text-[#F3F4F6]">NOVA 운영 대시보드</h1><p className="text-sm text-[#929AA6] mt-2">카드 매입과 브랜드 협업을 한 곳에서 관리합니다.</p></header>
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">{cards.map(c=><button key={c.label} className="text-left border border-[#303741] rounded-lg p-4 bg-[#171C23] hover:border-[#C5CBD3] space-y-2" onClick={()=>setActiveMenu(c.menu)}><c.icon size={20} className="text-[#C5CBD3]"/><p className="text-xs text-[#929AA6]">{c.label}</p><p className="font-mono-tabular text-3xl font-semibold">{c.value}</p></button>)}</div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section className="border border-[#303741] rounded-lg p-5 bg-[#11151A] space-y-3"><div className="flex justify-between gap-3 items-center"><h2 className="text-lg font-semibold">최근 매입 요청</h2><button onClick={()=>setActiveMenu('buybacks')} className="text-xs inline-flex gap-1 items-center">모두 보기 <ArrowRight size={13}/></button></div>{latest.length?latest.map(b=><div key={b.id} className="border-t border-[#303741] pt-3"><p className="text-sm font-medium break-words">{b.cardName}</p><p className="text-xs text-[#929AA6] mt-1">{b.status} · {formatKST(b.createdAt)}</p></div>):<p className="text-sm text-[#929AA6]">검토 대기 중인 요청이 없습니다.</p>}</section>
      <section className="border border-[#303741] rounded-lg p-5 bg-[#11151A] space-y-4"><h2 className="text-lg font-semibold">최근 7일 운영 지표</h2><div className="flex justify-between text-sm"><span>매입 접수 이벤트</span><strong>{buybackClicks}</strong></div><div className="flex justify-between text-sm"><span>광고 문의 버튼 클릭</span><strong>{adClicks}</strong></div><div className="flex justify-between text-sm"><span>페이지 방문 이벤트</span><strong>{recent.filter(e=>e.eventType==='page_view').length}</strong></div><p className="text-xs text-[#929AA6] leading-relaxed">클릭은 실제 문의 발송·계약과 다릅니다. 광고 문의는 이메일 및 Instagram에서 확인하고, 캠페인은 협찬 관리에서 기록하세요.</p><div className="flex flex-wrap gap-2"><button onClick={()=>setActiveMenu('sponsors')} className="min-h-10 px-3 py-2 text-xs font-semibold rounded bg-[#C5CBD3] text-[#080A0D]">광고 캠페인 관리</button><button onClick={()=>setActiveMenu('analytics')} className="min-h-10 px-3 py-2 text-xs rounded border border-[#303741]">통계 상세</button></div></section>
    </div>
  </div>;
}
