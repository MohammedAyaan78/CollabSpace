import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppNotification } from '../../types';
import api from '../../services/api';
import {
  Bell,
  CheckCheck,
  MessageSquare,
  UserPlus,
  FileText,
} from 'lucide-react';

export const NotificationPopover: React.FC = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const popoverRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 25000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const handleItemClick = async (notif: AppNotification) => {
    if (!notif.isRead) {
      await api.markNotificationRead(notif.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
    if (notif.link) {
      setIsOpen(false);
      navigate(notif.link);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'COMMENT':
        return <MessageSquare className="h-3.5 w-3.5 text-[#364BEB]" />;
      case 'INVITATION':
        return <UserPlus className="h-3.5 w-3.5 text-[#10B981]" />;
      default:
        return <FileText className="h-3.5 w-3.5 text-[#71717A]" />;
    }
  };

  return (
    <div className="relative" ref={popoverRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-1.5 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F6] transition-colors"
        title="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#364BEB] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#364BEB]"></span>
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-80 rounded-xl bg-white border border-[#E4E4E7] shadow-modal z-50 overflow-hidden animate-in fade-in">
          {/* Header */}
          <div className="p-3 border-b border-[#E8E8EC] flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-semibold text-xs text-[#18181B]">
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#EBF0FF] text-[#364BEB]">
                  {unreadCount}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="flex items-center gap-1 text-[11px] font-medium text-[#364BEB] hover:underline"
              >
                <CheckCheck className="h-3 w-3" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-72 overflow-y-auto divide-y divide-[#F0F0F3]">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleItemClick(notif)}
                className={`p-3 flex items-start gap-2.5 cursor-pointer hover:bg-[#FAFAFA] transition-colors ${
                  !notif.isRead ? 'bg-[#F9FAFB]' : ''
                }`}
              >
                <div className="p-1.5 rounded-md bg-[#F4F4F6] shrink-0 mt-0.5">
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="text-xs font-semibold text-[#18181B] truncate">
                    {notif.title}
                  </div>
                  <div className="text-[11px] text-[#71717A] line-clamp-2 mt-0.5">
                    {notif.message}
                  </div>
                  <div className="text-[10px] text-[#A1A1AA] mt-1">
                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                {!notif.isRead && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#364BEB] mt-1.5"></span>
                )}
              </div>
            ))}

            {notifications.length === 0 && (
              <div className="py-8 text-center text-xs text-[#A1A1AA]">
                All caught up
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
