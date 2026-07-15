import { useState, useEffect, useMemo } from 'react';
import { DEFAULTS } from '../constants/config';
import { runSimulation } from '../utils/math';

// Helper function to generate UUIDs with a fallback
const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for environments where crypto.randomUUID is not available
  // This is less robust but widely compatible
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export function useCalculator() {
  const [values, setValues] = useState(() => {
    const saved = localStorage.getItem('etf_calc_values');
    if (!saved) return DEFAULTS;
    const parsed = JSON.parse(saved);
    return {
      ...DEFAULTS,
      ...parsed,
      oneTimePayments: parsed.oneTimePayments || [],
      actualValues: parsed.actualValues || []
    };
  });

  useEffect(() => {
    localStorage.setItem('etf_calc_values', JSON.stringify(values));
  }, [values]);

  const simulation = useMemo(() => runSimulation(values), [values]);

  const updateValue = (name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
  };

  const addOneTimePayment = (payment) => {
    setValues(prev => ({
      ...prev,
      oneTimePayments: [...(prev.oneTimePayments || []), { ...payment, id: generateUUID() }]
    }));
  };

  const removeOneTimePayment = (id) => {
    setValues(prev => ({
      ...prev,
      oneTimePayments: (prev.oneTimePayments || []).filter(p => p.id !== id)
    }));
  };

  const addActualValue = (val) => {
    setValues(prev => ({
      ...prev,
      actualValues: [...(prev.actualValues || []), { ...val, id: generateUUID() }]
    }));
  };

  const removeActualValue = (id) => {
    setValues(prev => ({
      ...prev,
      actualValues: (prev.actualValues || []).filter(v => v.id !== id)
    }));
  };

  const savePlan = () => {
    const planData = {};
    // Basisjahr (Start) mit in den Plan aufnehmen
    planData[values.startYear] = values.startCapital;
    
    simulation.rows.forEach(row => {
      planData[row.year] = row.capital;
    });
    setValues(prev => ({ ...prev, plan: planData }));
  };

  const clearPlan = () => setValues(prev => ({ ...prev, plan: null }));
  
  const resetAll = () => setValues(DEFAULTS);

  return {
    values,
    simulation,
    updateValue,
    addOneTimePayment,
    removeOneTimePayment,
    addActualValue,
    removeActualValue,
    savePlan,
    clearPlan,
    resetAll
  };
}