import React, { createContext, useContext, useReducer } from 'react';
import { dataset as initialDataset } from '../data/dataset';
import { MicorrizaRecord } from '../data/types';

// ── Types ────────────────────────────────────────────────────────────────────

type Action =
  | { type: 'ADD'; record: MicorrizaRecord }
  | { type: 'UPDATE'; index: number; record: MicorrizaRecord }
  | { type: 'DELETE'; index: number };

interface DatasetContextValue {
  records: MicorrizaRecord[];
  addRecord: (record: MicorrizaRecord) => void;
  updateRecord: (index: number, record: MicorrizaRecord) => void;
  deleteRecord: (index: number) => void;
}

// ── Reducer ──────────────────────────────────────────────────────────────────

function reducer(state: MicorrizaRecord[], action: Action): MicorrizaRecord[] {
  switch (action.type) {
    case 'ADD':
      return [action.record, ...state];
    case 'UPDATE':
      return state.map((r, i) => (i === action.index ? action.record : r));
    case 'DELETE':
      return state.filter((_, i) => i !== action.index);
    default:
      return state;
  }
}

// ── Context ──────────────────────────────────────────────────────────────────

const DatasetContext = createContext<DatasetContextValue | null>(null);

export function DatasetProvider({ children }: { children: React.ReactNode }) {
  const [records, dispatch] = useReducer(reducer, initialDataset);

  const addRecord = (record: MicorrizaRecord) => dispatch({ type: 'ADD', record });
  const updateRecord = (index: number, record: MicorrizaRecord) =>
    dispatch({ type: 'UPDATE', index, record });
  const deleteRecord = (index: number) => dispatch({ type: 'DELETE', index });

  return (
    <DatasetContext.Provider value={{ records, addRecord, updateRecord, deleteRecord }}>
      {children}
    </DatasetContext.Provider>
  );
}

export function useDataset(): DatasetContextValue {
  const ctx = useContext(DatasetContext);
  if (!ctx) throw new Error('useDataset must be used inside DatasetProvider');
  return ctx;
}
