'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { Cover, ActionRow, ArticleRow } from '@/components/article/ArticleComponents';
import { ARTICLES as ART } from '@/lib/mock-data';

const Quote = ({ text }: { text: string }) => (
  <div className="my-6 p-5.5 bg-white dark:bg-[#1C1C1C] border border-red-100 dark:border-white/5 border-l-4 border-l-[var(--red)] rounded-2xl relative transition-colors">
    <div className="absolute -top-0.5 left-6">
      <Icon name="quote" size={28} color="var(--red)" />
    </div>
    <div className="font-semibold italic text-[18px] leading-[1.5] text-[#1a1c1c] dark:text-white text-balance transition-colors">
      {text}
    </div>
  </div>
);

export default function ArticlePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [following, setFollowing] = useState(false);

  const a = ART.find(x => x.id === id) || ART[0];
  const related = ART.filter(x => x.id !== a.id).slice(0, 4);

  const onOpen = (article: any) => {
    router.push(`/article/${article.id}`);
  };

  return (
    <div className="fade-in pt-4 md:pt-6 px-4 md:px-14 max-w-[1280px] mx-auto pb-16 transition-colors duration-300">
      <button 
        onClick={() => router.back()} 
        className="flex items-center gap-2 text-[13px] font-semibold text-[#1a1c1c] dark:text-white mb-3 hover:opacity-70 transition-opacity"
      >
        <Icon name="arrow-left" size={16} /> Home &gt; {a.cat || 'World'}
      </button>

      <div className="max-w-[760px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-[18px]">
          <div className="epilogue font-semibold text-[24px] md:text-[32px] leading-[1.15] text-balance flex-1 text-[#1a1c1c] dark:text-white transition-colors">{a.title}</div>
          <button className="flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-full bg-[var(--red)] text-white text-[12px] font-bold shrink-0 mt-1.5 hover:shadow-md transition-all">
            <Icon name="speaker" size={14} color="#fff" /> Listen
          </button>
        </div>

        <Cover cover={a.cover} height={340} radius={12} className="w-full" />

        <div className="text-[15px] leading-[1.7] text-[#1a1c1c] dark:text-[#a0a0a0] mt-5.5 font-medium transition-colors">
          {a.excerpt || 'A developing story from the TMN newsroom.'}
        </div>

        <div className="my-[22px] mb-[18px]">
          <ActionRow article={a} />
        </div>

        {/* author card */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-soft)] dark:bg-[#1C1C1C] mb-[22px] shadow-sm transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-[42px] h-[42px] rounded-full overflow-hidden border border-black/5 dark:border-white/10">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" className="w-full h-full object-cover" alt="Author" />
            </div>
            <div>
              <div className="font-bold text-[14px] text-[#1a1c1c] dark:text-white transition-colors">{(a as any).author?.name || 'Alex Rivera'}</div>
              <div className="text-[11.5px] text-[var(--muted)]">{(a as any).author?.role || 'Senior Tech Editor • 6 min read'}</div>
            </div>
          </div>
          <button 
            onClick={() => setFollowing(!following)} 
            className={`py-2 px-4 rounded-full text-[12px] font-bold transition-all ${
              following 
                ? 'bg-white dark:bg-transparent text-[var(--red)] border border-[var(--red)]' 
                : 'bg-[var(--red)] text-white shadow-sm'
            }`}
          >
            {following ? 'Following' : '+ Follow'}
          </button>
        </div>

        {/* body */}
        <div className="text-[15px] leading-[1.75] text-[#1a1c1c] dark:text-white whitespace-pre-wrap text-balance transition-colors">
          {(a.body || '').split('\n\n').map((p, i) => (
            <React.Fragment key={i}>
              <p className="mb-[18px]">{p}</p>
              {i === 0 && (a as any).quote && <Quote text={(a as any).quote} />}
              {i === 1 && (
                <div className="my-5">
                  <Cover cover={a.cover} height={300} radius={12} className="w-full" />
                  <div className="text-center text-[12px] italic text-[var(--muted)] mt-4">
                    Digital workspaces are becoming the new town squares for the next generation.
                  </div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* comments placeholder */}
        <div className="mt-9">
          <div className="epilogue font-semibold text-xl mb-2 text-[#1a1c1c] dark:text-white transition-colors">Comments</div>
          <div className="flex items-center gap-2.5 mt-5.5 py-2.5 px-4 rounded-full border border-black/10 dark:border-white/10 bg-white dark:bg-[#1C1C1C] shadow-sm transition-colors">
            <Icon name="plus" size={18} color="#999" />
            <input 
              placeholder="Add to the discussion..." 
              className="flex-1 border-none outline-none bg-transparent text-[13.5px] py-1.5 text-[#1a1c1c] dark:text-white placeholder:text-gray-400"
            />
            <button className="text-[18px]">😊</button>
            <button className="w-8.5 h-8.5 rounded-full bg-[var(--red)] text-white flex items-center justify-center hover:shadow-md transition-all">
              <Icon name="send" size={14} color="#fff" />
            </button>
          </div>
        </div>
      </div>

      {/* Related */}
      <div className="mt-12 pt-6 border-t border-black/5 dark:border-white/5 transition-colors">
        <div className="epilogue font-semibold text-xl mb-3.5 text-center md:text-left text-[#1a1c1c] dark:text-white transition-colors">Related stories</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {related.map(r => <ArticleRow key={r.id} article={r} onOpen={onOpen} />)}
        </div>
      </div>
    </div>
  );
}
