import React, { useState } from 'react';
import { Coffee, Sparkles, Check, Copy, Flame, Sliders, Calendar, ArrowUpRight, HelpCircle } from 'lucide-react';
import type { ProductRecommendation } from '../shared/types.js';

interface RecommendationCardProps {
  recommendation: ProductRecommendation | null;
  onAskFollowUp: (question: string) => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  onAskFollowUp,
}) => {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleCopy = () => {
    if (!recommendation) return;
    const text = `Рекомендация Кофейного сомелье:\n${recommendation.title}\n${recommendation.features.join(', ')}\nОбоснование: ${recommendation.reason}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'variety':
        return 'Рекомендованный сорт';
      case 'equipment':
        return 'Рекомендованное оборудование';
      case 'subscription':
        return 'Рекомендованная подписка';
      default:
        return 'Выбор сомелье';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'variety':
        return Flame;
      case 'equipment':
        return Sliders;
      case 'subscription':
        return Calendar;
      default:
        return Coffee;
    }
  };

  // 1. Neutral State before recommendation
  if (!recommendation) {
    return (
      <aside className="w-full lg:w-80 xl:w-96 shrink-0 flex flex-col gap-4">
        <div className="bg-[#FFFFFF] rounded-xl border border-[#EADBCE] p-5 shadow-xs flex flex-col">
          <div className="flex items-center gap-2.5 mb-4 text-[#7C695E]">
            <div className="w-8 h-8 rounded-lg bg-[#F8F5F0] border border-[#EADBCE] flex items-center justify-center text-[#C27838]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7C695E] block">
                Карточка сомелье
              </span>
              <span className="text-xs text-[#261A14] font-medium">
                Персональная рекомендация
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-[#FAF7F3] border border-dashed border-[#D8C7B8] p-5 text-center flex flex-col items-center justify-center min-h-[220px]">
            <div className="w-12 h-12 rounded-full bg-[#F3ECE4] text-[#C27838] flex items-center justify-center mb-3">
              <Coffee className="w-6 h-6 stroke-[1.75]" />
            </div>
            <h4 className="font-serif-display text-base font-bold text-[#261A14] mb-1.5">
              Пока рекомендация не сформирована
            </h4>
            <p className="text-xs text-[#7C695E] leading-relaxed max-w-xs">
              Задайте вопрос о любимом вкусе (с кислинкой или сладкий шоколадный), способе приготовления или подписке, и сомелье подберет точный сорт или аксессуар с подробным обоснованием.
            </p>
          </div>

          {/* Roastery Standards */}
          <div className="mt-5 pt-4 border-t border-[#EADBCE] flex flex-col gap-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7C695E]">
              Стандарты обжарщика:
            </span>
            <div className="text-xs text-[#5C4A40] flex items-start gap-2">
              <span className="text-[#C27838] font-bold">·</span>
              <span>100% Specialty Арабика с оценкой Q-грейдера 84+ баллов</span>
            </div>
            <div className="text-xs text-[#5C4A40] flex items-start gap-2">
              <span className="text-[#C27838] font-bold">·</span>
              <span>Свежая обжарка на заказ за 1–2 дня до отправки</span>
            </div>
            <div className="text-xs text-[#5C4A40] flex items-start gap-2">
              <span className="text-[#C27838] font-bold">·</span>
              <span>Индивидуальный помол под любой способ заваривания</span>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // 2. Active Recommendation State
  const Icon = getTypeIcon(recommendation.type);
  const typeLabel = getTypeLabel(recommendation.type);

  return (
    <aside className="w-full lg:w-80 xl:w-96 shrink-0 flex flex-col gap-4">
      <div className="bg-[#FFFFFF] rounded-xl border border-[#D9C4B0] overflow-hidden shadow-sm flex flex-col transition-all">
        {/* Header Ribbon */}
        <div className="bg-[#2D1F18] text-[#F3EBE1] px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-[#C27838]" />
            <span className="text-xs font-semibold tracking-wide uppercase">
              {typeLabel}
            </span>
          </div>
          <span className="text-[11px] bg-white/10 px-2 py-0.5 rounded text-[#D8C7B8]">
            Выбор сомелье
          </span>
        </div>

        {/* Product Photography */}
        {recommendation.imageUrl && !imgError ? (
          <div className="relative aspect-4/3 bg-[#F8F5F0] overflow-hidden">
            <img
              src={recommendation.imageUrl}
              alt={recommendation.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-103"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
            {recommendation.price && (
              <div className="absolute bottom-2.5 right-2.5 bg-[#2D1F18]/90 backdrop-blur-xs text-white text-xs font-mono font-medium px-2 py-1 rounded">
                {recommendation.price}
              </div>
            )}
          </div>
        ) : (
          <div className="aspect-4/3 bg-gradient-to-br from-[#F5EFEB] to-[#EADFD3] flex flex-col items-center justify-center p-4 text-center">
            <Coffee className="w-10 h-10 text-[#C27838] mb-2" />
            <span className="font-serif-display text-sm font-bold text-[#261A14]">
              {recommendation.title}
            </span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-5 flex flex-col gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#7C695E] mb-1">
              <span>{recommendation.weightOrInterval || 'Свежая обжарка'}</span>
              <span>·</span>
              <span>Демо-витрина</span>
            </div>
            <h3 className="font-serif-display text-xl font-bold text-[#261A14] leading-snug">
              {recommendation.title}
            </h3>
          </div>

          {/* Key Characteristics */}
          {recommendation.features && recommendation.features.length > 0 && (
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7C695E] block mb-2">
                Характеристики и профиль:
              </span>
              <ul className="flex flex-col gap-1.5">
                {recommendation.features.map((feature, i) => (
                  <li key={i} className="text-xs text-[#3E2C22] flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#C27838] mt-0.5 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Sommelier Reason */}
          <div className="bg-[#FAF7F3] rounded-lg p-3 border border-[#EADBCE]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C27838] block mb-1">
              Почему именно этот выбор:
            </span>
            <p className="text-xs text-[#261A14] leading-relaxed">
              {recommendation.reason}
            </p>
          </div>

          {/* Interactive CTAs */}
          <div className="flex flex-col gap-2 pt-1 border-t border-[#EADBCE]">
            <button
              onClick={() => onAskFollowUp(`Расскажите подробнее рецепт и способ заваривания для ${recommendation.title}`)}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold bg-[#2D1F18] text-[#FBF8F3] hover:bg-[#3D291F] transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Спросить рецепт приготовления</span>
            </button>

            <button
              onClick={handleCopy}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium bg-[#F3ECE4] text-[#261A14] hover:bg-[#EADBCE] border border-[#E4D5C5] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Рекомендация скопирована!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#7C695E]" />
                  <span>Скопировать рекомендацию</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
