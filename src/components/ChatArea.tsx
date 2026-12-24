import React, { useRef, useEffect } from 'react';
import { Send, Coffee, Sparkles, ExternalLink, AlertCircle, RefreshCw, HelpCircle, User } from 'lucide-react';
import type { ChatMessage, KnowledgeStatus } from '../shared/types.js';

interface ChatAreaProps {
  messages: ChatMessage[];
  isLoading: boolean;
  input: string;
  setInput: (value: string) => void;
  onSendMessage: (text?: string) => void;
  onResetChat: () => void;
  knowledgeStatus: KnowledgeStatus | null;
  onRefreshKnowledge: () => void;
  selectedCategory: string | null;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  isLoading,
  input,
  setInput,
  onSendMessage,
  onResetChat,
  knowledgeStatus,
  onRefreshKnowledge,
  selectedCategory,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && input.trim().length > 0) {
        onSendMessage();
      }
    }
  };

  const isKnowledgeError = knowledgeStatus?.status === 'error';

  const starterQuestions = [
    'Какой помол выбрать для эспрессо?',
    'Люблю сладкий кофе без кислоты, готовлю капучино. Что выбрать?',
    'Как работает регулярная подписка на кофе?',
    'Как правильно хранить свежеобжаренный кофе?',
  ];

  return (
    <main className="flex-1 min-w-0 flex flex-col bg-[#FFFFFF] rounded-xl border border-[#EADBCE] shadow-xs overflow-hidden h-[calc(100vh-130px)] lg:h-[calc(100vh-140px)]">
      {/* Category context indicator if selected */}
      {selectedCategory && (
        <div className="bg-[#FAF7F3] border-b border-[#EADBCE] px-4 py-2 flex items-center justify-between text-xs text-[#5C4A40]">
          <div className="flex items-center gap-2 truncate">
            <span className="text-[#C27838] font-semibold">Фокус диалога:</span>
            <span className="font-medium text-[#261A14] truncate">{selectedCategory}</span>
          </div>
          <span className="text-[11px] text-[#7C695E] shrink-0">
            Сомелье учитывает этот раздел
          </span>
        </div>
      )}

      {/* Messages Scrollable Viewport */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4">
        {/* Welcome Hero Message */}
        <div className="bg-[#FAF7F3] rounded-xl p-4 sm:p-5 border border-[#EADBCE] flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-[#2D1F18] text-[#FBF8F3] flex items-center justify-center shrink-0 mt-0.5">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-display text-lg font-bold text-[#261A14]">
                Приветствуем в демонстрационном магазине обжарщика!
              </h2>
              <p className="text-xs sm:text-sm text-[#5C4A40] mt-1 leading-relaxed">
                Я — AI «Кофейный сомелье». Помогу Вам сориентироваться в ассортименте моносортов и блендов, подобрать помол под рожковую кофеварку, фильтр или турку, а также расскажу об условиях подписки и хранения.
              </p>
            </div>
          </div>

          {/* Quick starter chips */}
          <div className="pt-2 border-t border-[#EADBCE]/70">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7C695E] block mb-2">
              Популярные вопросы для начала:
            </span>
            <div className="flex flex-wrap gap-2">
              {starterQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => onSendMessage(q)}
                  disabled={isLoading}
                  className="text-xs py-1.5 px-3 rounded-lg bg-[#FFFFFF] hover:bg-[#F3ECE4] text-[#261A14] border border-[#D8C7B8] hover:border-[#C27838] transition-colors text-left disabled:opacity-50 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Knowledge Base Warning Alert if offline */}
        {isKnowledgeError && (
          <div className="rounded-xl bg-[#FDF4E7] border border-[#EAC996] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#8A3A1B]">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#C27838] mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-[#662810]">
                  База знаний Google Sheets временно недоступна
                </p>
                <p className="text-[11px] text-[#7A3619] mt-0.5">
                  Сомелье консультирует строго по актуальным строкам таблицы и не использует выдуманные данные.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={onRefreshKnowledge}
                className="px-3 py-1.5 rounded-lg bg-[#8A3A1B] text-white font-medium hover:bg-[#662810] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Повторить проверку</span>
              </button>
              {knowledgeStatus?.viewUrl && (
                <a
                  href={knowledgeStatus.viewUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-[#EAC996] text-[#8A3A1B] font-medium hover:bg-[#FAF7F3] transition-colors flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Открыть</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* Dialogue Messages */}
        {messages.map(msg => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[85%] rounded-2xl p-4 sm:p-4.5 ${
                  isUser
                    ? 'bg-[#2D1F18] text-[#FAF7F3] rounded-br-xs shadow-xs'
                    : msg.error
                    ? 'bg-[#FDF2F0] text-[#8A241C] border border-[#F3C4C0] rounded-bl-xs'
                    : 'bg-[#FAF7F3] text-[#261A14] border border-[#EADBCE] rounded-bl-xs shadow-xs'
                }`}
              >
                {/* Author Label */}
                <div className="flex items-center justify-between gap-3 mb-2 text-[11px] opacity-75">
                  <div className="flex items-center gap-1.5 font-medium">
                    {isUser ? (
                      <>
                        <User className="w-3 h-3" />
                        <span>Вы</span>
                      </>
                    ) : (
                      <>
                        <Coffee className="w-3 h-3 text-[#C27838]" />
                        <span>Кофейный сомелье</span>
                      </>
                    )}
                  </div>
                  <span>{msg.timestamp}</span>
                </div>

                {/* Message Body */}
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {msg.text}
                </p>

                {/* Sources Citations from Google Sheets */}
                {!isUser && msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#EADBCE]/80 flex flex-col gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7C695E]">
                      Источники из базы Google Sheets:
                    </span>
                    <div className="flex flex-col gap-1">
                      {msg.sources.map((src, idx) => (
                        <div
                          key={idx}
                          className="text-[11px] text-[#5C4A40] bg-white/70 p-1.5 rounded border border-[#EADBCE]/50 flex items-start gap-1.5"
                        >
                          <span className="font-mono font-semibold text-[#C27838] shrink-0">
                            [Строка {src.rowNumber}]
                          </span>
                          <div className="flex-1 min-w-0">
                            <span className="font-medium text-[#261A14]">{src.category}: </span>
                            <span className="italic">«{src.question}»</span>
                          </div>
                          {knowledgeStatus?.viewUrl && (
                            <a
                              href={knowledgeStatus.viewUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                              title="Открыть в Google Sheets"
                              aria-label="Открыть в Google Sheets"
                              className="text-[#7C695E] hover:text-[#C27838] p-0.5 shrink-0"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading / Thinking Indicator */}
        {isLoading && (
          <div className="flex items-start gap-2.5 max-w-[85%]">
            <div className="w-8 h-8 rounded-full bg-[#2D1F18] text-[#FBF8F3] flex items-center justify-center shrink-0">
              <Coffee className="w-4 h-4 animate-bounce" />
            </div>
            <div className="bg-[#FAF7F3] border border-[#EADBCE] rounded-2xl rounded-bl-xs p-3.5 shadow-xs flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#C27838] animate-ping" />
                <span className="w-2 h-2 rounded-full bg-[#C27838] opacity-75" />
                <span className="w-2 h-2 rounded-full bg-[#C27838] opacity-50" />
              </div>
              <span className="text-xs text-[#5C4A40] font-medium">
                Сомелье изучает базу знаний и подбирает ответ...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box Area */}
      <div className="border-t border-[#EADBCE] bg-[#FAF7F3] p-3 sm:p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isLoading && input.trim().length > 0) {
              onSendMessage();
            }
          }}
          className="flex flex-col gap-2"
        >
          <div className="relative rounded-xl border border-[#D8C7B8] bg-white focus-within:border-[#C27838] focus-within:ring-2 focus-within:ring-[#C27838]/20 transition-all shadow-2xs">
            <textarea
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, 3000))}
              onKeyDown={handleKeyDown}
              placeholder="Спросите сомелье о вкусе, кислотности, помоле или подписке... (Enter для отправки)"
              disabled={isLoading}
              className="w-full p-3 text-sm text-[#261A14] placeholder-[#9E8C82] resize-none focus:outline-none bg-transparent"
            />

            <div className="px-3 pb-2 flex items-center justify-between text-xs text-[#7C695E]">
              <span className="font-mono text-[11px] tabular-nums">
                {input.length} / 3000
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isLoading || input.trim().length === 0}
                  className="px-4 py-1.5 rounded-lg bg-[#2D1F18] text-[#FBF8F3] hover:bg-[#3D291F] disabled:opacity-40 disabled:hover:bg-[#2D1F18] font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Отправить</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-1 text-[11px] text-[#7C695E]">
            <span>Shift + Enter для переноса строки</span>
            <button
              type="button"
              onClick={onResetChat}
              className="hover:text-[#261A14] hover:underline cursor-pointer"
            >
              Очистить историю диалога
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};
