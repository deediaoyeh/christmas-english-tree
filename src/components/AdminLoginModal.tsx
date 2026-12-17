import React, { useState } from 'react';
import { Lock, X, Check } from 'lucide-react';

interface AdminLoginModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

const ADMIN_PASS = 'npttc87';

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  onSuccess,
  onClose,
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === ADMIN_PASS) {
      onSuccess();
    } else {
      setError('密碼不正確，請再試一次。');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-base font-bold">管理者登入</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 transition hover:bg-white/20"
            aria-label="關閉"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-3 p-5">
          <p className="text-xs font-medium text-slate-600">
            登入管理者模式後，即可編輯或取下樹上的祝福卡片。
          </p>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              管理者密碼
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              placeholder="請輸入管理者密碼"
              autoFocus
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base focus:border-slate-900 focus:outline-none sm:text-sm"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600">
              {error}
            </p>
          )}

          <div className="mt-1 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              <Check className="h-4 w-4" />
              登入
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
