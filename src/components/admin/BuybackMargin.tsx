import React, { useState } from 'react';
import { formatKRW } from '../../lib/utils';

export function BuybackMargin({ offer, onUseOffer, onMemo }: {offer:string; onUseOffer:(value:string)=>void; onMemo:(value:string)=>void}) {
  const [sale,setSale]=useState('');
  const [fee,setFee]=useState('0');
  const [other,setOther]=useState('0');
  const [profit,setProfit]=useState('0');
  const parse=(s:string)=>Number(s.replace(/[^\d.]/g,''))||0;
  const exit=parse(sale), costs=parse(fee)+parse(other), goal=parse(profit), proposed=parse(offer);
  const net=exit-costs, max=Math.max(0,net-goal);
  const margin=net-proposed;
  const valid=exit>0;
  return <details className="border border-[#303741] rounded-md p-4 bg-[#11151A] space-y-3">
    <summary className="text-sm font-semibold text-[#F3F4F6] cursor-pointer">매입가 및 예상 마진 계산</summary>
    <p className="text-xs text-[#929AA6] leading-relaxed">실제 판매 가능한 금액을 입력하고 수수료·배송비·위험 비용을 차감하세요. 예상 값이며 거래 성사를 보장하지 않습니다.</p>
    <div className="grid grid-cols-2 gap-3">{([['예상 판매금액',sale,setSale],['수수료 (원)',fee,setFee],['배송·기타 비용',other,setOther],['목표 이익 (원)',profit,setProfit]] as [string,string,(v:string)=>void][]).map(([label,value,change])=><label key={label} className="text-xs text-[#929AA6] grid gap-1">{label}<input type="number" min={0} step={1} inputMode="numeric" value={value} onChange={e=>change(e.target.value)} className="w-full min-w-0 px-2 py-2 rounded border border-[#303741] bg-[#080A0D] text-[#F3F4F6]"/></label>)}</div>
    <div className="grid grid-cols-2 gap-3 text-xs"><div className="p-3 border border-[#303741] rounded"><p className="text-[#929AA6]">최대 제안가</p><p className="font-semibold text-lg mt-1">{valid?formatKRW(max):'—'}</p></div><div className="p-3 border border-[#303741] rounded"><p className="text-[#929AA6]">현재 제안 예상 이익</p><p className={`font-semibold text-lg mt-1 ${valid&&margin<0?'text-red-300':'text-[#F3F4F6]'}`}>{valid&&offer.trim()?formatKRW(margin):'—'}</p></div></div>
    <div className="flex flex-wrap gap-2"><button type="button" disabled={!valid||max<=0} onClick={()=>onUseOffer(String(max))} className="min-h-10 px-3 py-2 rounded border border-[#303741] text-xs font-semibold disabled:opacity-40">최대 제안가 적용</button><button type="button" disabled={!valid} onClick={()=>onMemo(`예상 판매가: ${formatKRW(exit)} / 비용: ${formatKRW(costs)} / 목표 이익: ${formatKRW(goal)} / 최대 제안가: ${formatKRW(max)}`)} className="min-h-10 px-3 py-2 rounded border border-[#303741] text-xs font-semibold disabled:opacity-40">계산 기록을 메모에 추가</button></div>
  </details>;
}
