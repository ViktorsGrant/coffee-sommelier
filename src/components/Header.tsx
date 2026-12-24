import React from 'react';
import { Coffee, RefreshCw, ExternalLink, RotateCcw, AlertCircle, CheckCircle2, Database } from 'lucide-react';
import type { KnowledgeStatus } from '../shared/types.js';

interface HeaderProps {
  knowledgeStatus: KnowledgeStatus | null;
  isLoadingStatus: boolean;
  onRefreshKnowledge: () => void;
  onResetChat: () => void;
  activeMobileTab: 'categories' | 'chat' | 'recommendation';
  setActiveMobileTab: (tab: 'categories' | 'chat' | 'recommendation') => void;
  hasRecommendation: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  knowledgeStatus,
  isLoadingStatus,
  onRefreshKnowledge,
  onResetChat,
  activeMobileTab,
  setActiveMobileTab,
  hasRecommendation,
}) => {
  const isOk = knowledgeStatus?.status === 'ok';

  return (
    <header className="border-b border-[#EADBCE] bg-[#FCFAF7] sticky top-0 z-30 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
      {/* Demo Store Disclaimer Banner */}
      <div className="bg-[#2D1F18] text-[#F3EBE1] text-xs py-1.5 px-4 text-center font-medium tracking-wide">
        <span>Учебный демонстрационный интернет-магазин обжарщика кофе · Без оформления реальных заказов и платежей</span>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Zone */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#C27838]/10 text-[#C27838] flex items-center justify-center border border-[#C27838]/20 shrink-0">
            <Coffee className="w-4 h-4 sm:w-5 sm:h-5 text-[#C27838]" />
          </div>
          <div>
            <h1 className="font-serif-display text-base sm:text-2xl font-bold tracking-tight text-[#261A14] leading-tight">
              Кофейный сомелье
            </h1>
            <p className="text-[11px] text-[#7C695E] hidden md:block">
              AI-консультант свежеобжаренного кофе и оборудования
            </p>
          </div>
        </div>

        {/* Live Knowledge Base Status & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Knowledge Status Badge */}
          <div className="flex items-center gap-1 sm:gap-2 bg-[#F3ECE4] px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-[#E4D5C5] text-[11px] sm:text-xs">
            <Database className="w-3.5 h-3.5 text-[#7C695E] shrink-0" />
            <div className="flex items-center gap-1">
              {isOk ? (
                <>
                  <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                  <span className="font-medium text-[#261A14] whitespace-nowrap">
                    {knowledgeStatus?.rowCount ?? 20} <span className="hidden sm:inline">строк</span>
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-700 shrink-0" />
                  <span className="font-medium text-[#8A3A1B] whitespace-nowrap">
                    <span className="hidden sm:inline">База </span>недоступна
                  </span>
                </>
              )}
            </div>

            {/* Refresh Button */}
            <button
              onClick={onRefreshKnowledge}
              disabled={isLoadingStatus}
              title="Обновить статус базы знаний Google Sheets"
              aria-label="Обновить статус таблицы"
              className="p-0.5 text-[#7C695E] hover:text-[#261A14] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isLoadingStatus ? 'animate-spin' : ''}`} />
            </button>

            {/* View Google Sheets Link */}
            {knowledgeStatus?.viewUrl && (
              <a
                href={knowledgeStatus.viewUrl}
                target="_blank"
                rel="noreferrer noopener"
                title="Открыть таблицу Google Sheets в новой вкладке"
                aria-label="Открыть таблицу Google Sheets"
                className="p-0.5 text-[#7C695E] hover:text-[#C27838] transition-colors"
              >
                <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </a>
            )}
          </div>

          {/* New Dialogue Button */}
          <button
            onClick={onResetChat}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold text-[#FBF8F3] bg-[#2D1F18] hover:bg-[#3E2C22] rounded-lg transition-colors shadow-sm whitespace-nowrap cursor-pointer"
            title="Начать новый диалог с сомелье"
          >
            <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">Новый диалог</span>
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher (Ensures all 3 zones are reachable without horizontal scroll) */}
      <div className="lg:hidden border-t border-[#EADBCE] bg-[#F7F2EC] px-4 py-2 flex items-center justify-between gap-1 text-xs">
        <button
          onClick={() => setActiveMobileTab('categories')}
          className={`flex-1 py-1.5 px-2 rounded-md font-medium text-center transition-colors cursor-pointer ${
            activeMobileTab === 'categories'
              ? 'bg-[#2D1F18] text-white shadow-xs'
              : 'text-[#5C4A40] hover:bg-[#EADBCE]/50'
          }`}
        >
          Категории
        </button>
        <button
          onClick={() => setActiveMobileTab('chat')}
          className={`flex-1 py-1.5 px-2 rounded-md font-medium text-center transition-colors cursor-pointer ${
            activeMobileTab === 'chat'
              ? 'bg-[#2D1F18] text-white shadow-xs'
              : 'text-[#5C4A40] hover:bg-[#EADBCE]/50'
          }`}
        >
          Чат сомелье
        </button>
        <button
          onClick={() => setActiveMobileTab('recommendation')}
          className={`flex-1 py-1.5 px-2 rounded-md font-medium text-center transition-colors relative cursor-pointer ${
            activeMobileTab === 'recommendation'
              ? 'bg-[#2D1F18] text-white shadow-xs'
              : 'text-[#5C4A40] hover:bg-[#EADBCE]/50'
          }`}
        >
          Рекомендация
          {hasRecommendation && (
            <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-[#C27838]" />
          )}
        </button>
      </div>
    </header>
  );
};
