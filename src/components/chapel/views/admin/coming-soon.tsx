'use client';

import { Youtube, UserCog, Bell } from 'lucide-react';

interface ComingSoonProps {
  title: string;
  description: string;
  icon: 'youtube' | 'admins';
}

const icons = { youtube: Youtube, admins: UserCog };

export default function ComingSoon({ title, description, icon }: ComingSoonProps) {
  const Icon = icons[icon];
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">{title}</h2>
      <p className="text-gray-600 text-sm mb-6">Manage this section from the production admin dashboard.</p>
      <div className="bg-white rounded-xl shadow-sm p-12 text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-[#f4e4c1]/60 rounded-full flex items-center justify-center mx-auto mb-4">
          <Icon className="w-8 h-8 text-[#1e3a5f]" />
        </div>
        <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm max-w-md mx-auto mb-6">{description}</p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#f4e4c1]/40 border border-[#f9a825]/30 text-[#1e3a5f] rounded-lg text-xs font-medium">
          <Bell className="w-3.5 h-3.5" />
          Live in the production build
        </div>
      </div>
    </div>
  );
}
