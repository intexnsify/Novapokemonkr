import React, { useEffect, useState } from 'react';
import { getBlob, getDownloadURL, ref } from 'firebase/storage';
import { storage } from '../../lib/firebase';
import { SafeImage } from '../SafeImage';

/** Supports both historical download URLs and new administrator-only object paths. */
export function PrivateBuybackPhoto({ value, index }: {value:string; index:number}) {
  const [url,setUrl]=useState('');
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    let active=true, objectUrl='';
    setUrl('');setFailed(false);
    if (/^https:\/\//i.test(value)) { setUrl(value);return; }
    if (!/^buybacks\/[a-zA-Z0-9_-]{1,128}\/[a-zA-Z0-9_.-]{1,128}$/.test(value)) {setFailed(true);return;}
    const file=ref(storage,value);
    const run=async()=>{
      try {
        const blob=await getBlob(file,5*1024*1024);
        if (!active) return;
        objectUrl=URL.createObjectURL(blob);setUrl(objectUrl);
      } catch {
        // A browser may lack the bucket CORS configuration needed for getBlob.
        // Only the authenticated admin can obtain the existing download URL.
        try { const fallback=await getDownloadURL(file); if(active) setUrl(fallback); }
        catch { if(active)setFailed(true); }
      }
    };
    void run();
    return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[value]);
  if (!url) return <div className="aspect-square rounded border border-[#303741] grid place-items-center text-xs text-[#929AA6] p-3 text-center">{failed?'사진을 불러오지 못했습니다. 관리자 Storage 권한을 확인해 주세요.':'사진 불러오는 중…'}</div>;
  return <a href={url} target="_blank" rel="noopener noreferrer" className="block aspect-square rounded border border-[#303741] overflow-hidden bg-[#080A0D]" aria-label={`첨부 사진 ${index+1} 확대`}><SafeImage src={url} alt={`첨부 ${index+1}`} className="w-full h-full object-cover"/></a>;
}
