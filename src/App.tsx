import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header.js';
import { CategorySidebar } from './components/CategorySidebar.js';
import { ChatArea } from './components/ChatArea.js';
import { RecommendationCard } from './components/RecommendationCard.js';
import type { ChatMessage, KnowledgeStatus, ProductRecommendation, ChatResponse } from './shared/types.js';

export default function App() {
  const [knowledgeStatus, setKnowledgeStatus] = useState<KnowledgeStatus | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState<boolean>(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoadingChat, setIsLoadingChat] = useState<boolean>(false);
  const [recommendation, setRecommendation] = useState<ProductRecommendation | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeMobileTab, setActiveMobileTab] = useState<'categories' | 'chat' | 'recommendation'>('chat');

  // Fetch knowledge base status
  const fetchStatus = useCallback(async (refresh = false) => {
    setIsLoadingStatus(true);
    try {
      const res = await fetch(`/api/knowledge-status${refresh ? '?refresh=true' : ''}`);
      if (res.ok) {
        const data = (await res.json()) as KnowledgeStatus;
        setKnowledgeStatus(data);
      } else {
        const errData = await res.json().catch(() => ({}));
        setKnowledgeStatus({
          status: 'error',
          rowCount: 0,
          lastFetched: null,
          categories: [],
          viewUrl: 'https://docs.google.com/spreadsheets/d/1KdO4LnqoMmAYLGJ_gUZrlxyQA9kHotN3l-goq3zJIzQ/edit#gid=418784750',
          csvUrl: '',
          errorMessage: errData.error || `HTTP ${res.status}`,
        });
      }
    } catch (err: unknown) {
      setKnowledgeStatus({
        status: 'error',
        rowCount: 0,
        lastFetched: null,
        categories: [],
        viewUrl: 'https://docs.google.com/spreadsheets/d/1KdO4LnqoMmAYLGJ_gUZrlxyQA9kHotN3l-goq3zJIzQ/edit#gid=418784750',
        csvUrl: '',
        errorMessage: err instanceof Error ? err.message : 'Сетевая ошибка при проверке таблицы',
      });
    } finally {
      setIsLoadingStatus(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  // Handle message submission
  const handleSendMessage = async (customText?: string) => {
    const textToSend = (customText !== undefined ? customText : input).trim();
    if (!textToSend || isLoadingChat) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: timeStr,
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setIsLoadingChat(true);

    // On mobile, ensure we switch to chat view
    setActiveMobileTab('chat');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          selectedCategory: selectedCategory || undefined,
          history: newHistory.map(m => ({ sender: m.sender, text: m.text })),
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        const errorText = errJson.error || `Ошибка сервера (HTTP ${response.status})`;

        const errorMsg: ChatMessage = {
          id: `err-${Date.now()}`,
          sender: 'sommelier',
          text: errorText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          error: true,
        };
        setMessages(prev => [...prev, errorMsg]);
        return;
      }

      const data = (await response.json()) as ChatResponse;

      const sommelierMsg: ChatMessage = {
        id: `sommelier-${Date.now()}`,
        sender: 'sommelier',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: data.sources,
        recommendation: data.recommendation,
      };

      setMessages(prev => [...prev, sommelierMsg]);

      if (data.recommendation) {
        setRecommendation(data.recommendation);
      }
    } catch (err: unknown) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'sommelier',
        text: err instanceof Error ? err.message : 'Не удалось связаться с сервером сомелье.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        error: true,
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoadingChat(false);
    }
  };

  const handleResetChat = () => {
    setMessages([]);
    setRecommendation(null);
    setInput('');
    setSelectedCategory(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5F0] text-[#261A14]">
      {/* Top Header Bar */}
      <Header
        knowledgeStatus={knowledgeStatus}
        isLoadingStatus={isLoadingStatus}
        onRefreshKnowledge={() => fetchStatus(true)}
        onResetChat={handleResetChat}
        activeMobileTab={activeMobileTab}
        setActiveMobileTab={setActiveMobileTab}
        hasRecommendation={recommendation !== null}
      />

      {/* Main 3-Zone Workspace */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 lg:p-6 flex flex-col lg:flex-row gap-5 items-stretch">
        {/* Left Zone: Categories (Always visible on desktop, tab-switched on mobile) */}
        <div className={`lg:block ${activeMobileTab === 'categories' ? 'block' : 'hidden lg:block'}`}>
          <CategorySidebar
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              // Switch to chat on mobile when category is tapped
              setActiveMobileTab('chat');
            }}
            onAskQuestion={(q) => handleSendMessage(q)}
            knowledgeStatus={knowledgeStatus}
          />
        </div>

        {/* Center Zone: Sommelier Chat */}
        <div className={`flex-1 min-w-0 ${activeMobileTab === 'chat' ? 'block' : 'hidden lg:block'}`}>
          <ChatArea
            messages={messages}
            isLoading={isLoadingChat}
            input={input}
            setInput={setInput}
            onSendMessage={handleSendMessage}
            onResetChat={handleResetChat}
            knowledgeStatus={knowledgeStatus}
            onRefreshKnowledge={() => fetchStatus(true)}
            selectedCategory={selectedCategory}
          />
        </div>

        {/* Right Zone: Sommelier Recommendation */}
        <div className={`lg:block ${activeMobileTab === 'recommendation' ? 'block' : 'hidden lg:block'}`}>
          <RecommendationCard
            recommendation={recommendation}
            onAskFollowUp={(q) => handleSendMessage(q)}
          />
        </div>
      </div>
    </div>
  );
}
