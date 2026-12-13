import { useCallback, useEffect, useRef, useState } from 'react';
import { createId } from '../lib/ids.js';
import { loadState, saveState } from '../lib/storage.js';
import { supabase } from '../lib/supabase.js';

function toExpense(row) {
  return {
    id: row.id,
    amount: row.amount_kopecks,
    categoryId: row.category_id,
    categoryName: row.category_name,
    date: row.expense_date,
    comment: row.comment,
    createdAt: Date.parse(row.created_at),
  };
}

function toDatabaseRow(expense, userId, categories) {
  const category = categories.find((item) => item.id === expense.categoryId);
  return {
    id: expense.id,
    user_id: userId,
    amount_kopecks: expense.amount,
    category_id: expense.categoryId,
    category_name: category?.name ?? expense.categoryName ?? 'Без категории',
    expense_date: expense.date,
    comment: expense.comment,
    created_at: new Date(expense.createdAt).toISOString(),
  };
}

function errorMessage(error) {
  return error?.message || 'Не удалось сохранить данные. Попробуйте ещё раз.';
}

export function useTracker(userId) {
  const [boot] = useState(loadState);
  const [state, setState] = useState(() => ({ ...boot.state, expenses: [] }));
  const [loadStatus, setLoadStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [settingsSaveError, setSettingsSaveError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const pendingMutations = useRef(0);

  useEffect(() => {
    let active = true;

    const loadExpenses = async () => {
      setLoadStatus('loading');
      setLoadError('');

      try {
        const legacyExpenses = boot.state.expenses;
        if (legacyExpenses.length > 0) {
          const legacyRows = legacyExpenses.map((expense) =>
            toDatabaseRow(expense, userId, boot.state.categories),
          );
          const { error } = await supabase.from('expenses').upsert(legacyRows, { onConflict: 'id' });
          if (error) throw error;
        }

        const { data, error } = await supabase
          .from('expenses')
          .select('*')
          .order('expense_date', { ascending: false })
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (!active) return;

        const expenses = data.map(toExpense);
        const categoriesById = new Map(boot.state.categories.map((category) => [category.id, category]));
        for (const expense of expenses) {
          if (!categoriesById.has(expense.categoryId)) {
            categoriesById.set(expense.categoryId, {
              id: expense.categoryId,
              name: expense.categoryName,
              builtin: false,
            });
          }
        }

        setState({
          ...boot.state,
          categories: [...categoriesById.values()],
          expenses,
        });
        setLoadStatus('ready');
      } catch (error) {
        if (!active) return;
        setLoadError(errorMessage(error));
        setLoadStatus('error');
      }
    };

    void loadExpenses();
    return () => {
      active = false;
    };
  }, [boot, retryCount, userId]);

  useEffect(() => {
    if (loadStatus !== 'ready') return;
    setSettingsSaveError(!saveState({ ...state, expenses: [] }));
  }, [loadStatus, state]);

  const runMutation = useCallback(async (request) => {
    pendingMutations.current += 1;
    setSaving(true);
    setSaveError('');

    try {
      await request();
      return true;
    } catch (error) {
      setSaveError(errorMessage(error));
      return false;
    } finally {
      pendingMutations.current -= 1;
      setSaving(pendingMutations.current > 0);
    }
  }, []);

  const addExpense = useCallback(
    async (expense) =>
      runMutation(async () => {
        const row = toDatabaseRow(expense, userId, state.categories);
        const { data, error } = await supabase.from('expenses').insert(row).select().single();
        if (error) throw error;
        setState((current) => ({ ...current, expenses: [toExpense(data), ...current.expenses] }));
      }),
    [runMutation, state.categories, userId],
  );

  const updateExpense = useCallback(
    async (id, patch) =>
      runMutation(async () => {
        const row = toDatabaseRow(
          { ...state.expenses.find((expense) => expense.id === id), ...patch },
          userId,
          state.categories,
        );
        const { data, error } = await supabase
          .from('expenses')
          .update(row)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        setState((current) => ({
          ...current,
          expenses: current.expenses.map((expense) => (expense.id === id ? toExpense(data) : expense)),
        }));
      }),
    [runMutation, state.categories, state.expenses, userId],
  );

  const deleteExpense = useCallback(
    async (id) =>
      runMutation(async () => {
        const { error } = await supabase.from('expenses').delete().eq('id', id).select('id').single();
        if (error) throw error;
        setState((current) => ({
          ...current,
          expenses: current.expenses.filter((expense) => expense.id !== id),
        }));
      }),
    [runMutation],
  );

  const setLimit = useCallback(
    (limit) => setState((current) => ({ ...current, monthlyLimit: limit })),
    [],
  );

  const addCategory = useCallback((name) => {
    const trimmed = name.trim();
    const existing = state.categories.find(
      (category) => category.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (existing) return existing.id;

    const category = { id: createId('cat'), name: trimmed, builtin: false };
    setState((current) => ({ ...current, categories: [...current.categories, category] }));
    return category.id;
  }, [state.categories]);

  return {
    state,
    bootWarning: boot.warning,
    loadStatus,
    loadError,
    retryLoad: () => setRetryCount((count) => count + 1),
    saveError,
    settingsSaveError,
    saving,
    addExpense,
    updateExpense,
    deleteExpense,
    setLimit,
    addCategory,
  };
}
