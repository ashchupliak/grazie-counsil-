import React, { useState } from 'react';

interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
}

export function Tabs({ tabs, activeTab, onTabChange, className = '' }: TabsProps) {
  return (
    <div
      className={`flex items-center gap-1 p-1 bg-dark-bg-tertiary rounded-lg ${className}`}
      role="tablist"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={activeTab === tab.id}
          className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === tab.id
              ? 'bg-dark-bg-secondary text-dark-text-primary shadow-sm'
              : 'text-dark-text-secondary hover:text-dark-text-primary hover:bg-dark-bg-hover'
          }`}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.icon}
          <span>{tab.label}</span>
          {tab.badge}
        </button>
      ))}
    </div>
  );
}

interface TabPanelProps {
  children: React.ReactNode;
  isActive: boolean;
  className?: string;
}

export function TabPanel({ children, isActive, className = '' }: TabPanelProps) {
  if (!isActive) return null;

  return (
    <div role="tabpanel" className={`animate-fade-in ${className}`}>
      {children}
    </div>
  );
}

// Convenience component for simple tabs
interface SimpleTabsProps {
  tabs: Array<{
    id: string;
    label: string;
    content: React.ReactNode;
    icon?: React.ReactNode;
    badge?: React.ReactNode;
  }>;
  defaultTab?: string;
  className?: string;
  contentClassName?: string;
}

export function SimpleTabs({
  tabs,
  defaultTab,
  className = '',
  contentClassName = '',
}: SimpleTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id || '');

  const tabHeaders = tabs.map((tab) => ({
    id: tab.id,
    label: tab.label,
    icon: tab.icon,
    badge: tab.badge,
  }));

  return (
    <div className={className}>
      <Tabs tabs={tabHeaders} activeTab={activeTab} onTabChange={setActiveTab} />
      <div className={`mt-4 ${contentClassName}`}>
        {tabs.map((tab) => (
          <TabPanel key={tab.id} isActive={activeTab === tab.id}>
            {tab.content}
          </TabPanel>
        ))}
      </div>
    </div>
  );
}
