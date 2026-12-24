import React from 'react';
import { Flame, Sliders, Calendar, Box, Truck, HelpCircle, ChevronRight, Layers } from 'lucide-react';
import type { KnowledgeStatus } from '../shared/types.js';

export interface CategoryItem {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  sampleQuestions: string[];
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'coffee-selection',
    name: 'Подбор кофе',
    description: 'Кислотность, сладость, плотность тела, моносорта и бленды',
    icon: Flame,
    sampleQuestions: [
      'Какой сорт выбрать для эспрессо и капучино?',
      'Люблю сладкий кофе без кислоты, что посоветуете?',
      'Ищу яркий фруктовый кофе с кислинкой для фильтра или V60.',
      'Есть ли у вас качественный кофе без кофеина (декаф)?',
    ],
  },
  {
    id: 'grind-brew',
    name: 'Помол и заваривание',
    description: 'Настройки помола, воронка V60, френч-пресс, мока, турка',
    icon: Sliders,
    sampleQuestions: [
      'Какой помол выбрать для эспрессо?',
      'Какой помол и пропорции нужны для воронки V60?',
      'Как правильно заваривать кофе во френч-прессе?',
      'Какой помол подходит для гейзерной кофеварки (мока)?',
    ],
  },
  {
    id: 'subscription',
    name: 'Подписка',
    description: 'Регулярная доставка каждые 2, 3 или 4 недели со скидкой 10%',
    icon: Calendar,
    sampleQuestions: [
      'Как устроена регулярная подписка на кофе?',
      'Можно ли менять сорта, помол или ставить подписку на паузу?',
      'Какие скидки и бонусы дает кофейная подписка?',
      'Как происходит оплата и можно ли отменить подписку?',
    ],
  },
  {
    id: 'storage',
    name: 'Хранение',
    description: 'Правила свежести, клапан дегазации, хранение и сроки',
    icon: Box,
    sampleQuestions: [
      'Как правильно хранить свежеобжаренный зерновой кофе?',
      'Можно ли хранить кофе в обычном холодильнике?',
      'Какой срок годности и пик вкуса у зерна после обжарки?',
      'Что лучше покупать: зерно или молотый кофе?',
    ],
  },
  {
    id: 'delivery-payment',
    name: 'Доставка, оплата и возврат',
    description: 'Сроки СДЭК/курьер, СБП, карты, правила возврата товаров',
    icon: Truck,
    sampleQuestions: [
      'Какие способы и сроки доставки действуют в магазине?',
      'Каковы условия бесплатной доставки и способы оплаты?',
      'Можно ли вернуть кофе или обменять поврежденный заказ?',
      'Как оформить замену или возврат оборудования?',
    ],
  },
];

interface CategorySidebarProps {
  selectedCategory: string | null;
  onSelectCategory: (categoryName: string | null) => void;
  onAskQuestion: (question: string) => void;
  knowledgeStatus: KnowledgeStatus | null;
}

export const CategorySidebar: React.FC<CategorySidebarProps> = ({
  selectedCategory,
  onSelectCategory,
  onAskQuestion,
  knowledgeStatus,
}) => {
  const getCategoryCount = (categoryName: string) => {
    if (!knowledgeStatus?.categories) return null;
    const found = knowledgeStatus.categories.find(
      c => c.name.toLowerCase().trim() === categoryName.toLowerCase().trim()
    );
    return found ? found.count : null;
  };

  const activeCategoryObj = CATEGORIES.find(c => c.name === selectedCategory);

  return (
    <aside className="w-full lg:w-72 xl:w-80 shrink-0 flex flex-col gap-4">
      {/* Category List Card */}
      <div className="bg-[#FFFFFF] rounded-xl border border-[#EADBCE] p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7C695E]">
            Разделы магазина
          </span>
          {selectedCategory && (
            <button
              onClick={() => onSelectCategory(null)}
              className="text-xs text-[#C27838] hover:underline font-medium cursor-pointer"
            >
              Сбросить фильтр
            </button>
          )}
        </div>

        <nav className="flex flex-col gap-1.5" aria-label="Категории сомелье">
          {CATEGORIES.map(category => {
            const Icon = category.icon;
            const isSelected = selectedCategory === category.name;
            const count = getCategoryCount(category.name);

            return (
              <button
                key={category.id}
                onClick={() => onSelectCategory(isSelected ? null : category.name)}
                className={`w-full flex items-start gap-3 p-2.5 rounded-lg text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#2D1F18] text-[#FBF8F3] shadow-xs'
                    : 'text-[#261A14] hover:bg-[#F8F5F0]'
                }`}
              >
                <div
                  className={`p-1.5 rounded-md shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-white/15 text-[#F8F5F0]'
                      : 'bg-[#F3ECE4] text-[#C27838]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold truncate leading-tight">
                      {category.name}
                    </span>
                    {count !== null && (
                      <span
                        className={`text-[11px] tabular-nums font-mono px-1.5 py-0.2 rounded ${
                          isSelected ? 'bg-white/20 text-white' : 'text-[#7C695E]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[11px] line-clamp-1 mt-0.5 ${
                      isSelected ? 'text-[#D8C7B8]' : 'text-[#7C695E]'
                    }`}
                  >
                    {category.description}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Quick Questions Block for Active Category or Overview */}
      <div className="bg-[#FFFFFF] rounded-xl border border-[#EADBCE] p-4 shadow-xs">
        <div className="flex items-center gap-2 mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#7C695E]">
          <HelpCircle className="w-3.5 h-3.5 text-[#C27838]" />
          <span>Быстрые вопросы {selectedCategory ? `· ${selectedCategory}` : ''}</span>
        </div>

        <p className="text-xs text-[#7C695E] mb-3">
          Нажмите на любой вопрос, чтобы получить профессиональный ответ сомелье со ссылкой на строки базы:
        </p>

        <div className="flex flex-col gap-1.5">
          {(activeCategoryObj ? activeCategoryObj.sampleQuestions : [
            'Какой помол выбрать для эспрессо?',
            'Люблю сладкий кофе без кислоты, готовлю капучино. Что выбрать?',
            'Как работает регулярная подписка на кофе?',
            'Как правильно хранить свежеобжаренный кофе?',
            'Ищу яркий фруктовый кофе с кислинкой для фильтра или V60.',
          ]).map((question, i) => (
            <button
              key={i}
              onClick={() => onAskQuestion(question)}
              className="group w-full text-left p-2 rounded-lg bg-[#FAF7F3] hover:bg-[#F3ECE4] text-xs text-[#261A14] border border-[#EADBCE]/60 hover:border-[#C27838]/40 transition-colors flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="line-clamp-2 leading-relaxed">{question}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#7C695E] group-hover:text-[#C27838] shrink-0 transition-transform group-hover:translate-x-0.5" />
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
