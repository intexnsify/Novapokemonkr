import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { trackAnalyticsEvent } from '../lib/analytics';
import { SeoManager } from '../components/SeoManager';

type LegalTab = 'privacy' | 'terms' | 'shipping' | 'business';

export const LegalPage: React.FC = () => {
  const { tab } = useParams<{ tab?: string }>();
  const { config } = useSite();

  const activeTab: LegalTab =
    tab === 'shipping' ? 'terms' : tab === 'terms' || tab === 'business' ? tab : 'privacy';

  useEffect(() => {
    trackAnalyticsEvent('page_view', `/legal/${activeTab}`);
  }, [activeTab]);

  const tabs: { id: LegalTab; label: string }[] = [
    { id: 'privacy', label: '개인정보처리방침' },
    { id: 'terms', label: '이용 안내' },
    { id: 'business', label: '사업자 정보' },
  ];

  const biz = config.legal.businessInfo;
  const hasAnyBizInfo = Boolean(
    biz.companyName || biz.representative || biz.registrationNumber || biz.ecommerceNumber || biz.address
  );

  return (
    <>
      <SeoManager
        title={tabs.find((t) => t.id === activeTab)?.label || '운영 및 약관'}
        description="NOVA 매입 신청 개인정보 안내, 거래 및 협업 이용 안내와 사업자 정보."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 md:py-14 space-y-8">
        <div className="border-b border-[#E5E7EB] pb-6 space-y-2">
          <p className="font-mono-tabular text-[11px] tracking-[0.2em] uppercase text-[#465C77] font-semibold">
            LEGAL &amp; POLICY
          </p>
          <h1 className="text-3xl font-semibold text-[#111827]">운영 정책 및 안내</h1>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <Link
              key={t.id}
              to={`/legal/${t.id}`}
              className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 border transition-colors ${
                activeTab === t.id
                  ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]'
                  : 'bg-[#FFFFFF] text-[#667085] border-[#E5E7EB] hover:text-[#111827]'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        <div className="border border-[#E5E7EB] rounded-lg p-6 sm:p-8 bg-[#FFFFFF]">
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[#111827]">개인정보처리방침</h2>
              <p className="text-sm text-[#667085] leading-relaxed whitespace-pre-line">
                NOVA는 매입 신청 검토 및 견적 회신을 위해 연락처, 상품 정보와 첨부 사진을 수집합니다. 상품 사진과 거래 관련 설명은 견적 검토에 필요한 범위로만 제출해 주세요.
              {'\n\n'}필수 항목: 회신 연락처, 매입 품목 및 수량, 사진이 없는 경우 상품명. 사진, 희망 가격, 상태와 추가 설명은 선택할 수 있습니다. 동의를 거부할 수 있으나 웹사이트를 통한 견적 신청은 제한됩니다.
              {'\n\n'}신청 기록은 거래 검토 권한이 있는 관리자만 열람하도록 운영합니다. 열람·정정·삭제 요청 및 보관 기간 관련 문의는 {config.brand.email || biz.supportContact || '공식 Instagram'}으로 연락해 주세요. 관련 거래 기록의 보존이 필요한 경우 해당 범위 내에서 보관합니다.
              </p>
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[#111827]">이용 안내</h2>
              <p className="text-sm text-[#667085] leading-relaxed whitespace-pre-line">
                NOVA 웹사이트는 카드 매입 견적 신청과 브랜드 광고·협업 문의를 제공하며, 온라인 상품 구매 또는 결제를 제공하지 않습니다.
              {'\n\n'}매입 신청은 거래 확정이 아닙니다. 상품 상태, 수량 및 시장 가격을 검토한 뒤 제안 금액과 거래 방법을 안내합니다. 최종 거래 조건과 발송·정산 시점은 거래 당사자 간 확인 후 확정됩니다.
              {'\n\n'}광고 및 협찬 콘텐츠는 구분하여 표시하며, 협업의 세부 내용과 비용은 개별 협의합니다.
              </p>
            </div>
          )}

          {activeTab === 'business' && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-[#111827]">사업자 정보</h2>
              {!hasAnyBizInfo ? (
                <div className="border border-[#E5E7EB] rounded-md p-5 bg-[#F5F6F8] space-y-2">
                  <p className="text-sm font-medium text-[#111827]">사업자 정보 등록 예정</p>
                  <p className="text-xs text-[#667085] leading-relaxed">
                    현재 공식 사업자 정보 슬롯이 미등록 상태입니다. 관리자 설정에서 실제 사업자 정보를 입력하면 이 영역에 자동으로 반영됩니다.
                  </p>
                  {biz.supportContact && (
                    <p className="text-xs font-mono-tabular text-[#111827] pt-1">
                      공식 문의 이메일: {biz.supportContact}
                    </p>
                  )}
                </div>
              ) : (
                <dl className="divide-y divide-[#E5E7EB] text-sm">
                  {biz.companyName && (
                    <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-[#667085]">상호명</dt>
                      <dd className="text-[#111827] font-medium">{biz.companyName}</dd>
                    </div>
                  )}
                  {biz.representative && (
                    <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-[#667085]">대표자</dt>
                      <dd className="text-[#111827] font-medium">{biz.representative}</dd>
                    </div>
                  )}
                  {biz.registrationNumber && (
                    <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-[#667085]">사업자등록번호</dt>
                      <dd className="font-mono-tabular text-[#111827]">{biz.registrationNumber}</dd>
                    </div>
                  )}
                  {biz.ecommerceNumber && (
                    <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-[#667085]">통신판매업신고번호</dt>
                      <dd className="font-mono-tabular text-[#111827]">{biz.ecommerceNumber}</dd>
                    </div>
                  )}
                  {biz.address && (
                    <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-[#667085]">사업장 소재지</dt>
                      <dd className="text-[#111827]">{biz.address}</dd>
                    </div>
                  )}
                  {biz.supportContact && (
                    <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-[#667085]">고객 문의</dt>
                      <dd className="font-mono-tabular text-[#465C77]">{biz.supportContact}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
