import { useState, useEffect, useMemo } from 'react';
import { DEFAULTS } from '../constants/config';
import { runSimulation } from '../utils/math';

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
      oneTimePayments: [...(prev.oneTimePayments || []), { ...payment, id: crypto.randomUUID() }]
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
      actualValues: [...(prev.actualValues || []), { ...val, id: crypto.randomUUID() }]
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