'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';

export default function DebtPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();

  const takeLoan = (amount: number, type: 'bank' | 'shark') => {
    if (type === 'bank') {
      if (state.bankLoanDebt > 0) {
        addLog('❌ Уже есть банковский кредит!');
        return;
      }
      setGameState({
        money: state.money + amount,
        bankLoanDebt: amount,
      });
      addLog(`🏦 Взял кредит: $${amount} (10% в месяц)`);
    } else {
      if (state.loanSharkDebt > 0) {
        addLog('❌ Уже есть долг у ростовщика!');
        return;
      }
      setGameState({
        money: state.money + amount,
        loanSharkDebt: amount,
      });
      addLog(`💸 Взял деньги у ростовщика: $${amount} (30% в неделю)`);
    }
  };

  const payDebt = (type: 'bank' | 'shark', payAll = false) => {
    if (type === 'bank') {
      if (state.bankLoanDebt <= 0) {
        addLog('❌ Нет банковского долга!');
        return;
      }
      let payment: number;
      if (payAll) {
        // Погасить весь долг
        payment = Math.min(state.bankLoanDebt, state.money);
      } else {
        // Погасить минимум (15% от долга)
        payment = Math.min(Math.max(state.bankLoanDebt * 0.15, 100), state.money);
      }
      if (payment <= 0) {
        addLog('❌ Недостаточно денег!');
        return;
      }
      setGameState({
        money: state.money - payment,
        bankLoanDebt: Math.max(0, state.bankLoanDebt - payment),
      });
      const isPaidFull = state.bankLoanDebt - payment <= 0;
      addLog(`✅ Вернул $${Math.round(payment)} банку${isPaidFull ? ' - долг полностью погашен!' : ''}`);
    } else {
      if (state.loanSharkDebt <= 0) {
        addLog('❌ Нет долга у ростовщика!');
        return;
      }
      let payment: number;
      if (payAll) {
        // Погасить весь долг
        payment = Math.min(state.loanSharkDebt, state.money);
      } else {
        // Погасить минимум (20% от долга)
        payment = Math.min(Math.max(state.loanSharkDebt * 0.2, 100), state.money);
      }
      if (payment <= 0) {
        addLog('❌ Недостаточно денег!');
        return;
      }
      setGameState({
        money: state.money - payment,
        loanSharkDebt: Math.max(0, state.loanSharkDebt - payment),
        daysSinceLoanSharkPayment: 0,
      });
      const isPaidFull = state.loanSharkDebt - payment <= 0;
      addLog(`✅ Вернул $${Math.round(payment)} ростовщику${isPaidFull ? ' - долг полностью погашен!' : ''}`);
    }
  };

  const bankDebt = Math.round(state.bankLoanDebt);
  const sharkDebt = Math.round(state.loanSharkDebt);
  const bankInterest = Math.round(bankDebt * 0.1);
  const sharkInterest = Math.round(sharkDebt * 0.3);

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      <div className="text-sm font-semibold mb-2">💳 Долги:</div>

      {/* Bank Debt */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-4 rounded-lg border border-blue-700">
        <div className="text-sm font-semibold mb-2">🏦 Банковский кредит:</div>
        {bankDebt > 0 ? (
          <div className="space-y-2 text-xs text-gray-300">
            <div>Долг: <span className="font-bold text-red-300">${bankDebt}</span></div>
            <div>Ежемесячный процент: <span className="font-bold text-orange-300">${bankInterest}</span></div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => payDebt('bank', false)}
                className="bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                💵 Минимум
              </button>
              <button
                onClick={() => payDebt('bank', true)}
                className="bg-green-600 hover:bg-green-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                ✅ Весь долг
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <button
              onClick={() => takeLoan(10000, 'bank')}
              disabled={state.money < 0}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded text-sm font-semibold transition"
            >
              💰 Взять $10,000
            </button>
            <button
              onClick={() => takeLoan(50000, 'bank')}
              disabled={state.money < 0}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded text-sm font-semibold transition"
            >
              💰 Взять $50,000
            </button>
          </div>
        )}
      </div>

      {/* Loan Shark Debt */}
      <div className="bg-gradient-to-r from-red-900 to-red-800 p-4 rounded-lg border border-red-700">
        <div className="text-sm font-semibold mb-2">💸 Долг у ростовщика:</div>
        {sharkDebt > 0 ? (
          <div className="space-y-2 text-xs text-gray-300">
            <div>Долг: <span className="font-bold text-red-300">${sharkDebt}</span></div>
            <div>Еженедельный процент: <span className="font-bold text-orange-300">${sharkInterest}</span></div>
            <div>Дней без платежа: <span className="font-bold text-yellow-300">{state.daysSinceLoanSharkPayment}</span></div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => payDebt('shark', false)}
                className="bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                💵 Минимум
              </button>
              <button
                onClick={() => payDebt('shark', true)}
                className="bg-green-600 hover:bg-green-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                ✅ Весь долг
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <button
              onClick={() => takeLoan(5000, 'shark')}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded text-sm font-semibold transition"
            >
              💰 Взять $5,000
            </button>
            <button
              onClick={() => takeLoan(25000, 'shark')}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded text-sm font-semibold transition"
            >
              💰 Взять $25,000
            </button>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs text-gray-300">
        <div className="font-semibold text-white mb-1">⚠️ Долги</div>
        <div className="space-y-1">
          <div>🏦 Банк: 10% в месяц (безопасно)</div>
          <div>💸 Ростовщик: 30% в неделю (опасно!)</div>
          <div>🚫 Невозврат долга ведёт к проблемам</div>
        </div>
      </div>
    </div>
  );
}
