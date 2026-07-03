import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RotateCcw, Info, Settings2, Plus, Trash2, Calendar, Target, CheckCircle2, X, ChevronDown, ChevronUp, History, Tag, Wallet, GripVertical, Moon, Sun } from 'lucide-react';

import { HELP_TEXTS } from './constants/config';
import { formatEUR } from './utils/math';
import { useCalculator } from './hooks/useCalculator';
import HeaderLogo from './assets/Logo.png';

// --- SHARED COMPONENTS ---

function Tooltip({ children, content, position = 'bottom-full', arrowPosition = 'left-1/2 -translate-x-1/2' }) {
  const [isVisible, setIsVisible] = useState(false);
  const tooltipRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target)) setIsVisible(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={tooltipRef} className="relative inline-block" onMouseEnter={() => setIsVisible(true)} onMouseLeave={() => setIsVisible(false)} onClick={(e) => { e.stopPropagation(); setIsVisible(!isVisible); }}>
      {children}
      {isVisible && (
        <div className={`absolute ${position} ${position.includes('left') || position.includes('right') ? '' : 'left-1/2 -translate-x-1/2'} mb-2 z-50 w-64 p-3 bg-gray-800 border border-gray-700 rounded shadow-xl text-xs text-gray-200 leading-normal font-normal animate-in fade-in zoom-in-95 duration-200 text-left dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200`}>
          {content}
          <div className={`absolute ${position.includes('bottom') ? 'top-full' : 'bottom-full'} ${arrowPosition} border-8 border-transparent ${position.includes('bottom') ? 'border-t-gray-800 dark:border-t-gray-900' : 'border-b-gray-800 dark:border-b-gray-900'}`}></div>
        </div>
      )}
    </div>
  );
}

function Modal({ isOpen, onClose, onConfirm, title, message, children, confirmLabel, confirmColorClass = "bg-white/10 hover:bg-white/20 text-white" }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-300 text-left">
      <div className="bg-white dark:bg-[#1e1e1e]/80 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden transform animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-white/5">
          <h3 className="text-gray-900 dark:text-white text-lg font-medium flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center"><Settings2 className="text-orange-400" size={18} /></div>
            {title}
          </h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition-all"><X size={18} /></button>
        </div>
        <div className="p-8">
          {message && <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-4">{message}</p>}
          {children}
        </div>
        <div className="flex gap-3 p-5 bg-gray-50 dark:bg-white/[0.02] border-t border-gray-200 dark:border-white/5 justify-end">
          <button onClick={onClose} className="px-5 py-2.5 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-white transition-all">Abbrechen</button>
          <button onClick={() => { if(onConfirm) onConfirm(); onClose(); }} className={`px-5 py-2.5 text-sm font-medium rounded-xl border border-gray-300 dark:border-white/10 shadow-lg transition-all ${confirmColorClass}`}>{confirmLabel || 'OK'}</button>
        </div>
      </div>
    </div>
  );
}

// --- MAIN APP COMPONENT ---

export default function App() {
  const {
    values, simulation, updateValue, addOneTimePayment, removeOneTimePayment,
    addActualValue, removeActualValue, savePlan, clearPlan, resetAll
  } = useCalculator();

  const [isDeletePlanModalOpen, setIsDeletePlanModalOpen] = useState(false);
  const [isResetAllModalOpen, setIsResetAllModalOpen] = useState(false);
  const [isAdvancedSettingsModalOpen, setIsAdvancedSettingsModalOpen] = useState(false);
  const [isSavingsExpanded, setIsSavingsExpanded] = useState(false);
  const [isPayoutExpanded, setIsPayoutExpanded] = useState(false);

  // Dark Mode State
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('etf_calc_dark_mode');
    return savedMode ? JSON.parse(savedMode) : true; // Default to dark mode
  });

  useEffect(() => {
    localStorage.setItem('etf_calc_dark_mode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(prevMode => !prevMode);


  const currentYear = new Date().getFullYear();

  // Erstelle einen effektiven Plan: Entweder den fixierten oder die aktuelle Live-Simulation
  const effectivePlan = useMemo(() => {
    if (values.plan) return values.plan;
    const p = { [String(values.startYear)]: values.startCapital };
    simulation.rows.forEach(r => { p[String(r.year)] = r.capital; });
    return p;
  }, [values.plan, values.startYear, values.startCapital, simulation.rows]);

  const ALL_COLUMNS = useMemo(() => [
    { id: 'ageYear', label: 'Alter / Jahr', alwaysVisible: true, isSticky: true },
    { id: 'depositsPayout', label: 'Ein-/Auszahlung', defaultMobileVisible: false },
    { id: 'interest', label: 'Rendite', defaultMobileVisible: false },
    { id: 'monthlyNetto', label: 'Gesamt-Rente', defaultMobileVisible: true },
    { id: 'capital', label: `ETF Guthaben (Ende des Jahres)`, defaultMobileVisible: true },
    { id: 'planDelta', label: 'Plan-Abweichung', defaultMobileVisible: !!values.plan },
    { id: 'actualValue', label: 'Echter Stand', defaultMobileVisible: (values.actualValues || []).length > 0 },
    { id: 'purchasingPower', label: `Kaufkraft (Sicht ${currentYear})`, defaultMobileVisible: true },
  ], [currentYear, values.plan, values.actualValues.length, values.startYear, values.durationSavings]);


  const [visibleColumns, setVisibleColumns] = useState(() => {
    const saved = localStorage.getItem('etf_calc_visible_columns');
    return saved ? JSON.parse(saved) : ALL_COLUMNS.map(col => col.id);
  });

  useEffect(() => {
    localStorage.setItem('etf_calc_visible_columns', JSON.stringify(visibleColumns));
  }, [visibleColumns]);

  const handleColumnToggle = (columnId) => {
    setVisibleColumns(prev => prev.includes(columnId) ? prev.filter(id => id !== columnId) : [...prev, columnId]);
  };

  const savingsRows = simulation.rows.filter(r => r.phase === 'savings');
  const payoutRows = simulation.rows.filter(r => r.phase === 'payout');

  return (
    <div className="min-h-screen p-4 md:p-8 font-sans bg-white text-gray-900 dark:bg-[#121212] dark:text-white">
      <div className="max-w-7xl mx-auto">
        <Header onReset={() => setIsResetAllModalOpen(true)} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />

        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-8 text-left">
          <Sidebar 
            values={values} 
            effectivePlan={effectivePlan}
            updateValue={updateValue} 
            addOneTimePayment={addOneTimePayment}
            removeOneTimePayment={removeOneTimePayment}
            addActualValue={addActualValue}
            removeActualValue={removeActualValue}
            savePlan={() => { savePlan(); if(!visibleColumns.includes('planDelta')) setVisibleColumns(p => [...p, 'planDelta']); }}
            clearPlan={() => setIsDeletePlanModalOpen(true)}
            onOpenAdvancedSettings={() => setIsAdvancedSettingsModalOpen(true)}
          />

          <main>
            <SummaryCards summary={simulation.summary} currentYear={currentYear} durationSavings={values.durationSavings} />

            <div className="bg-white dark:bg-[#1e1e1e] rounded-lg border border-gray-200 dark:border-[#333] overflow-hidden">
              <TableToolbar 
                allColumns={ALL_COLUMNS} 
                visibleColumns={visibleColumns} 
                onToggle={handleColumnToggle} 
                onReset={() => setVisibleColumns(ALL_COLUMNS.map(c => c.id))} 
              />

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse min-w-[600px] lg:min-w-full">
                  <thead className="sticky top-0 z-20">
                    <tr className="bg-gray-50 dark:bg-[#252525] text-gray-500 dark:text-gray-400">
                      {ALL_COLUMNS.filter(col => visibleColumns.includes(col.id)).map(col => (
                        <th key={col.id} className={`p-4 font-semibold whitespace-nowrap ${col.isSticky ? 'sticky left-0 bg-gray-50 dark:bg-[#252525] border-r border-gray-200 dark:border-[#333] z-30' : ''}`}>{col.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Savings Phase */}
                    {(isSavingsExpanded ? savingsRows : savingsRows.slice(0, 10)).map((row, idx) => (
                      <TableRow key={`s-${idx}`} row={row} columns={ALL_COLUMNS} visibleColumns={visibleColumns} plan={values.plan} effectivePlan={effectivePlan} />
                    ))}
                    <ExpandRow isVisible={savingsRows.length > 10} isExpanded={isSavingsExpanded} onClick={() => setIsSavingsExpanded(!isSavingsExpanded)} count={savingsRows.length} label="Ansparphase" />

                    {/* Divider */}
                    <tr className="bg-[#29b6f6]/5 text-[#29b6f6] font-bold"><td colSpan={visibleColumns.length} className="p-2 text-center text-[10px] tracking-widest uppercase border-y border-[#29b6f6]/20">Beginn Rentenphase</td></tr>

                    {/* Payout Phase */}
                    {(isPayoutExpanded ? payoutRows : payoutRows.slice(0, 10)).map((row, idx) => (
                      <TableRow key={`p-${idx}`} row={row} columns={ALL_COLUMNS} visibleColumns={visibleColumns} plan={values.plan} effectivePlan={effectivePlan} />
                    ))}
                    <ExpandRow isVisible={payoutRows.length > 10} isExpanded={isPayoutExpanded} onClick={() => setIsPayoutExpanded(!isPayoutExpanded)} count={payoutRows.length} label="Rentenphase" colorClass="text-orange-400 bg-orange-400/5" />
                  </tbody>
                </table>
              </div>
            </div>
          </main>
        </div>
      </div>

      <Modal isOpen={isDeletePlanModalOpen} onClose={() => setIsDeletePlanModalOpen(false)} onConfirm={clearPlan} title="Plan löschen?" message="Möchtest du den gespeicherten Referenz-Plan wirklich löschen?" confirmLabel="Plan löschen" />
      <Modal isOpen={isResetAllModalOpen} onClose={() => setIsResetAllModalOpen(false)} onConfirm={resetAll} title="Daten zurücksetzen?" message="Dies wird alle Eingaben und den Plan unwiderruflich löschen." confirmLabel="Alles zurücksetzen" />
      
      <Modal isOpen={isAdvancedSettingsModalOpen} onClose={() => setIsAdvancedSettingsModalOpen(false)} title="Erweiterte Einstellungen" confirmLabel="Speichern">
        <div className="space-y-4">
          <p className="text-gray-700 dark:text-gray-400 text-xs mb-4">Hier kannst du globale Parameter für die Rentenberechnung anpassen.</p>
          <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/5 space-y-4">
            <h4 className="text-[#29b6f6] text-[10px] uppercase font-bold tracking-widest">Gesetzliche Rente Abzüge</h4>
            <InputGroup label="Krankenversicherung (KV)" name="pensionKvRate" value={values.pensionKvRate} unit="%" step="0.1" help={HELP_TEXTS.pensionKvRate} onChange={updateValue} />
            <InputGroup label="Pflegeversicherung (PV)" name="pensionPvRate" value={values.pensionPvRate} unit="%" step="0.1" help={HELP_TEXTS.pensionPvRate} onChange={updateValue} />
            <InputGroup label="Vereinfachte Steuer" name="pensionTaxRate" value={values.pensionTaxRate} unit="%" step="0.5" help={HELP_TEXTS.pensionTaxRate} onChange={updateValue} />
          </div>
        </div>
      </Modal>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function Header({ onReset, darkMode, toggleDarkMode }) {
  return (
    <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 pb-4 border-b border-gray-300 dark:border-[#333]">
      <div className="flex items-center gap-4"> {/* Added a flex container for logo and text */}
        <img src={HeaderLogo} alt="ETF Logo" className="h-16 w-auto" /> {/* Changed h-12 to h-16 */}
        <div>
          <h1 className="text-2xl md:text-3xl font-light text-[#29b6f6] mb-1">Prognose: ETF Sparplan & Rentenphase</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Deine Eingaben werden privat auf deinem Gerät gespeichert</p>
        </div>
      </div>
      <div className="flex gap-2 mt-4 md:mt-0">
        <button onClick={toggleDarkMode} className="flex items-center gap-2 px-4 py-2 border border-gray-400/50 text-gray-400 hover:bg-gray-400/20 hover:text-white rounded transition-colors text-sm">
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button onClick={onReset} className="flex items-center gap-2 px-4 py-2 border border-red-400/50 text-red-400 hover:bg-red-400/20 hover:text-[#121212] rounded transition-colors text-sm"><RotateCcw size={16} /> Zurücksetzen</button>
      </div>
    </header>
  );
}

function Sidebar({ values, effectivePlan, updateValue, addOneTimePayment, removeOneTimePayment, addActualValue, removeActualValue, savePlan, clearPlan, onOpenAdvancedSettings }) {
  const [sectionOrder, setSectionOrder] = useState(() => {
    const saved = localStorage.getItem('etf_calc_sidebar_order');
    return saved ? JSON.parse(saved) : ['basis', 'anspar', 'vorsorge', 'einmal', 'payout', 'plan', 'depot'];
  });

  const [draggedIndex, setDraggedIndex] = useState(null);

  useEffect(() => {
    localStorage.setItem('etf_calc_sidebar_order', JSON.stringify(sectionOrder));
  }, [sectionOrder]);

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newOrder = [...sectionOrder];
    const item = newOrder[draggedIndex];
    newOrder.splice(draggedIndex, 1);
    newOrder.splice(index, 0, item);
    setSectionOrder(newOrder);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const otherPensionsBadgeCount = useMemo(() => {
    let count = 0;
    if (values.statutoryPension > 0) count++;
    if (values.companyPension > 0) count++;
    if (values.privatePension > 0) count++;
    return count;
  }, [values.statutoryPension, values.companyPension, values.privatePension]);

  const sections = {
    basis: (
      <FormSection key="basis" title="1. Basisdaten" defaultOpen={true}>
        <InputGroup label="Aktuelles Alter" name="currentAge" value={values.currentAge} unit="Jahre" help={HELP_TEXTS.currentAge} onChange={updateValue} />
        <InputGroup label="Startjahr" name="startYear" value={values.startYear} help={HELP_TEXTS.startYear} onChange={updateValue} />
        <InputGroup label="Erwartete Inflation p.a." name="inflationRate" value={values.inflationRate} unit="%" step="0.1" help={HELP_TEXTS.inflationRate} onChange={updateValue} />
      </FormSection>
    ),
    anspar: (
      <FormSection key="anspar" title="2. Ansparphase" defaultOpen={true}>
        <InputGroup label="Startkapital" name="startCapital" value={values.startCapital} unit="€" step="500" help={HELP_TEXTS.startCapital} onChange={updateValue} />
        <InputGroup label="Monatliche Einzahlung" name="monthlySavings" value={values.monthlySavings} unit="€" step="25" help={HELP_TEXTS.monthlySavings} onChange={updateValue} />
        <InputGroup label="Jährliche Einmalzahlung" name="yearlyOneTimeInvestment" value={values.yearlyOneTimeInvestment} unit="€" step="100" help={HELP_TEXTS.yearlyOneTimeInvestment} onChange={updateValue} />
        <InputGroup label="Erwartete Rendite p.a." name="yieldSavings" value={values.yieldSavings} unit="%" step="0.1" help={HELP_TEXTS.yieldSavings} onChange={updateValue} />
        <InputGroup label="Dauer Ansparphase" name="durationSavings" value={values.durationSavings} unit="Jahre" help={HELP_TEXTS.durationSavings} onChange={updateValue} />
      </FormSection>
    ),
    vorsorge: (
      <FormSection key="vorsorge" title="3. Sonstige Vorsorge" icon={<Wallet size={14}/>} defaultOpen={true} badgeCount={otherPensionsBadgeCount}>
        <div className="space-y-4">
           <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-lg border border-gray-200 dark:border-white/5">
             <div className="flex items-center justify-between mb-2">
                <div className="text-[10px] text-gray-500 uppercase tracking-wider">Gesetzliche Rente</div>
                <button onClick={onOpenAdvancedSettings} className="p-1 text-gray-500 hover:text-[#29b6f6] transition-colors" title="Abzüge konfigurieren"><Settings2 size={12} /></button>
             </div>
             <InputGroup label="Monatliche Rente (Bescheid)" name="statutoryPension" value={values.statutoryPension} unit="€" help={HELP_TEXTS.statutoryPension} onChange={updateValue} />
             <InputGroup label="Jahr des Bescheids" name="pensionStatementYear" value={values.pensionStatementYear} help={HELP_TEXTS.pensionStatementYear} onChange={updateValue} />
             <InputGroup label="Erw. Rentenanpassung p.a." name="pensionIncreaseRate" value={values.pensionIncreaseRate} unit="%" step="0.1" help={HELP_TEXTS.pensionIncreaseRate} onChange={updateValue} />
           </div>
           <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-lg border border-gray-200 dark:border-white/5">
             <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">Zusatzrenten (ab Rentenbeginn)</div>
             <InputGroup label="Betriebliche Rente (mtl.)" name="companyPension" value={values.companyPension} unit="€" help={HELP_TEXTS.companyPension} onChange={updateValue} />
             <InputGroup label="Private Rente (mtl.)" name="privatePension" value={values.privatePension} unit="€" help={HELP_TEXTS.privatePension} onChange={updateValue} />
           </div>
        </div>
      </FormSection>
    ),
    einmal: (
      <FormSection key="einmal" title="4. Einmalzahlungen" help={HELP_TEXTS.oneTimePayments} icon={<Plus size={14}/>} badgeCount={values.oneTimePayments?.length}>
        <OneTimePaymentForm onAdd={addOneTimePayment} startYear={values.startYear} duration={values.durationSavings + values.durationPayout} />
        <List items={values.oneTimePayments} onRemove={removeOneTimePayment} />
      </FormSection>
    ),
    payout: (
      <FormSection key="payout" title="5. Auszahlungsphase (ETF)">
        <SelectGroup
          label="Auszahlungsstrategie"
          name="payoutStrategy"
          value={values.payoutStrategy}
          options={[
            { value: 'yieldOnly', label: 'Nur Rendite entnehmen', help: HELP_TEXTS.payoutStrategyYieldOnly },
            { value: 'fixedAmount', label: 'Fester Betrag', help: HELP_TEXTS.payoutStrategyFixedAmount },
            { value: 'fixedPercentage', label: 'Fester Prozentsatz', help: HELP_TEXTS.payoutStrategyFixedPercentage },
          ]}
          help={HELP_TEXTS.payoutStrategy}
          onChange={updateValue}
        />
        {values.payoutStrategy === 'yieldOnly' && (
          <InputGroup label="Rendite-Entnahmeanteil" name="yieldPayoutRatio" value={values.yieldPayoutRatio} unit="%" step="5" help={HELP_TEXTS.yieldPayoutRatio} onChange={updateValue} />
        )}
        {values.payoutStrategy === 'fixedAmount' && (
          <InputGroup label="Monatliche Entnahme" name="fixedPayoutAmount" value={values.fixedPayoutAmount} unit="€" step="10" help={HELP_TEXTS.fixedPayoutAmount} onChange={updateValue} />
        )}
        {values.payoutStrategy === 'fixedPercentage' && (
          <InputGroup label="Jährlicher Entnahmeprozentsatz" name="fixedPayoutPercentage" value={values.fixedPayoutPercentage} unit="%" step="0.1" help={HELP_TEXTS.fixedPayoutPercentage} onChange={updateValue} />
        )}
        <InputGroup label="Erwartete Rendite p.a." name="yieldPayout" value={values.yieldPayout} unit="%" step="0.1" help={HELP_TEXTS.yieldPayout} onChange={updateValue} />
        <InputGroup label="Dauer Auszahlungsphase" name="durationPayout" value={values.durationPayout} unit="Jahre" help={HELP_TEXTS.durationPayout} onChange={updateValue} />
        <InputGroup label="Kapitalertragssteuer" name="taxRate" value={values.taxRate} unit="%" step="0.005" help={HELP_TEXTS.taxRate} onChange={updateValue} />
        <InputGroup label="Teilfreistellung" name="taxExemption" value={values.taxExemption} unit="%" help={HELP_TEXTS.taxExemption} onChange={updateValue} />
      </FormSection>
    ),
    plan: (
      <FormSection key="plan" title="6. Plan-Vergleich" help={HELP_TEXTS.planComparison} badgeCount={values.plan ? 1 : 0}>
        {values.plan ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-green-400 text-xs bg-green-400/5 p-2 rounded border border-green-400/20"><CheckCircle2 size={14} /><span>Plan fixiert.</span></div>
            <button onClick={clearPlan} className="w-full flex items-center justify-center gap-2 bg-red-400/10 text-red-400 hover:bg-red-400/20 py-2 rounded text-xs transition-colors border border-red-400/20"><Trash2 size={14} /> Plan löschen</button>
          </div>
        ) : (
          <button onClick={savePlan} className="w-full flex items-center justify-center gap-2 bg-[#29b6f6]/10 text-[#29b6f6] hover:bg-[#29b6f6]/20 py-2 rounded text-xs transition-colors border border-[#29b6f6]/20 font-medium"><Target size={14} /> Aktuellen Plan fixieren</button>
        )}
      </FormSection>
    ),
    depot: (
      <FormSection key="depot" title="7. Depot-Stände" help={HELP_TEXTS.actualValues} icon={<History size={14}/>} badgeCount={values.actualValues?.length}>
        <ActualValueForm onAdd={addActualValue} startYear={values.startYear} duration={values.durationSavings + values.durationPayout} />
        <ActualValueList items={values.actualValues} plan={effectivePlan} onRemove={removeActualValue} />
      </FormSection>
    ),
  };

  return (
    <aside className="space-y-6">
      {sectionOrder.map((id, index) => (
        <div 
          key={id}
          draggable
          onDragStart={(e) => handleDragStart(e, index)}
          onDragOver={(e) => handleDragOver(e, index)}
          onDragEnd={handleDragEnd}
          className={`relative group transition-all duration-200 ${draggedIndex === index ? 'opacity-40 scale-[0.98] grayscale' : 'opacity-100 scale-100'}`}
        >
          <div className="absolute -left-6 top-6 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing text-gray-400 dark:text-gray-600 hover:text-[#29b6f6] hidden lg:block">
            <GripVertical size={18} />
          </div>
          {sections[id]}
        </div>
      ))}
    </aside>
  );
}

function SummaryCards({ summary, currentYear, durationSavings }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <MetricBox title="ETF Kapital Ende" value={formatEUR(summary.endSavingsCapital)} highlight />
      <MetricBox title="Gesamtrente (Netto)" value={formatEUR(summary.totalMonthlyNetto)} color="text-orange-400" />
      <MetricBox title={`ETF Guthaben (${currentYear + durationSavings})`} value={formatEUR(summary.endSavingsCapital)} />
      <MetricBox title="Investiert Gesamt" value={formatEUR(summary.totalInvested)} />
    </div>
  );
}

function FormSection({ title, children, help, icon, defaultOpen = false, badgeCount = 0 }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="bg-white dark:bg-[#1e1e1e] p-5 rounded-lg border border-gray-200 dark:border-[#333]">
      <div className="flex items-center justify-between mb-4 border-b border-gray-200 dark:border-white/5 pb-2 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <div className="flex items-center gap-2 overflow-hidden">
          <h2 className="text-[#29b6f6] text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
            {icon}{title}
          </h2>
          {!isOpen && badgeCount > 0 && (
            <span className="flex items-center justify-center bg-[#29b6f6] text-[#121212] text-[9px] font-bold min-w-[14px] h-[14px] px-1 rounded-full animate-in zoom-in duration-300">
              {badgeCount}
            </span>
          )}
          {help && <Tooltip content={help}><Info size={12} className="text-gray-400 dark:text-gray-600 cursor-help" /></Tooltip>}
        </div>
        {isOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
      </div>
      {isOpen && <div className="animate-in fade-in slide-in-from-top-2 duration-200">{children}</div>}
    </section>
  );
}

function InputGroup({ label, name, value, unit, step = "1", help, onChange }) {
  return (
    <div className="mb-4 last:mb-0">
      <div className="flex items-center gap-1.5 mb-1 text-left">
        <label className="block text-xs text-gray-500 dark:text-gray-400">{label}</label>
        {help && <Tooltip content={help} position="bottom-full" arrowPosition="left-2"><Info size={12} className="text-gray-400 dark:text-gray-600 hover:text-[#29b6f6] cursor-help transition-colors" /></Tooltip>}
      </div>
      <div className="relative flex items-center">
        <input type="number" name={name} value={value} step={step} onChange={(e) => onChange(name, parseFloat(e.target.value) || 0)} className="w-full bg-gray-100 dark:bg-[#2a2a2a] border border-gray-300 dark:border-[#333] rounded px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:border-[#29b6f6] transition-colors pr-12 text-sm" />
        {unit && <span className="absolute right-3 text-gray-500 text-xs pointer-events-none">{unit}</span>}
      </div>
    </div>
  );
}

function SelectGroup({ label, name, value, options, help, onChange }) {
  return (
    <div className="mb-4 last:mb-0">
      <div className="flex items-center gap-1.5 mb-1 text-left">
        <label className="block text-xs text-gray-500 dark:text-gray-400">{label}</label>
        {help && <Tooltip content={help} position="bottom-full" arrowPosition="left-2"><Info size={12} className="text-gray-400 dark:text-gray-600 hover:text-[#29b6f6] cursor-help transition-colors" /></Tooltip>}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Tooltip key={option.value} content={option.help}>
            <button
              onClick={() => onChange(name, option.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                value === option.value
                  ? 'bg-[#29b6f6]/20 text-[#29b6f6] border-[#29b6f6]/50'
                  : 'bg-gray-100 dark:bg-[#2a2a2a] text-gray-700 dark:text-gray-400 border-gray-300 dark:border-[#333] hover:bg-gray-200 dark:hover:bg-[#3a3a3a]'
              }`}
            >
              {option.label}
            </button>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}

function TableRow({ row, columns, visibleColumns, effectivePlan }) {
  return (
    <tr className="border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/2 transition-colors group text-left">
      {columns.filter(col => visibleColumns.includes(col.id)).map(col => (
        <td key={col.id} className={`p-4 whitespace-nowrap ${col.isSticky ? 'sticky left-0 bg-white dark:bg-[#1e1e1e] border-r border-gray-200 dark:border-[#333] font-medium z-10 group-hover:bg-gray-50 dark:group-hover:bg-[#252525]' : ''}`}>
          {col.id === 'ageYear' && <>{row.age} <span className="text-gray-500 font-normal ml-1">/ {row.year}</span></>}
          {col.id === 'depositsPayout' && (
            row.phase === 'savings' ? (
              <div className="text-green-600 dark:text-green-400 text-xs leading-tight">
                + {formatEUR(row.deposits + row.oneTime)}
                {row.specificOneTimeDetails && row.specificOneTimeDetails.length > 0 && (
                  <Tooltip content={<div className="space-y-1">{row.specificOneTimeDetails.map((p,i) => <div key={i}>{p.label || 'Einzahlung'}: {formatEUR(p.amount)}</div>)}</div>}>
                    <div className="font-bold flex items-center gap-1 mt-0.5 cursor-help border-b border-dotted border-green-600/50 dark:border-green-400/50 w-fit"><Plus size={10} /> {formatEUR(row.specificOneTime)}</div>
                  </Tooltip>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-0.5">
                <div className="text-orange-600 dark:text-orange-400 text-xs">- {formatEUR(row.payoutBrutto)}</div>
                {row.specificOneTime > 0 && (
                   <Tooltip content={<div className="space-y-1">{row.specificOneTimeDetails.map((p,i) => <div key={i}>{p.label || 'Zusatzahlung'}: {formatEUR(p.amount)}</div>)}</div>}>
                    <div className="text-green-600 dark:text-green-400 font-bold flex items-center gap-1 text-[10px] cursor-help border-b border-dotted border-green-600/50 dark:border-green-400/50 w-fit"><Plus size={10} /> {formatEUR(row.specificOneTime)}</div>
                  </Tooltip>
                )}
              </div>
            )
          )}
          {col.id === 'interest' && <span className="text-green-600 dark:text-green-400">{formatEUR(row.interest)}</span>}
          {col.id === 'monthlyNetto' && (
             row.phase === 'payout' ? (
              <Tooltip content={
                <div className="space-y-2 min-w-[200px] bg-gray-900 border border-gray-700 rounded p-3 text-gray-200">
                  <div className="flex justify-between gap-4 border-b border-white/10 pb-1 mb-1"><span className="text-gray-400">Gesamt (Netto):</span><span className="font-bold text-[#29b6f6]">{formatEUR(row.totalMonthlyNetto)}</span></div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between gap-4"><span>ETF Entnahme (Netto):</span><span className="font-bold">{formatEUR(row.monthlyNetto)}</span></div>
                    
                    <div className="pt-1 mt-1 border-t border-white/5">
                      <div className="flex justify-between gap-4"><span>Ges. Rente (Brutto):</span><span className="font-bold">{formatEUR(row.statutoryPensionBrutto)}</span></div>
                      <div className="flex justify-between gap-4 text-red-400 text-[10px]"><span>- KV/PV:</span><span>{formatEUR(row.statutorySocialSecurity)}</span></div>
                      <div className="flex justify-between gap-4 text-red-400 text-[10px]"><span>- Einkommensteuer:</span><span>{formatEUR(row.statutoryTax)}</span></div>
                      <div className="flex justify-between gap-4 font-medium pl-2"><span>= Ges. Rente (Netto):</span><span>{formatEUR(row.statutoryPensionNetto)}</span></div>
                    </div>

                    <div className="flex justify-between gap-4 pt-1"><span>Betr./Privat:</span><span className="font-bold">{formatEUR(row.otherPensions)}</span></div>
                  </div>

                  <div className="border-t border-white/20 pt-1 mt-1 flex justify-between gap-4 text-[#29b6f6]">
                    <span>Kaufkraft heute:</span>
                    <span className="font-bold">{formatEUR(row.monthlyNettoPurchasingPowerNow)}</span>
                  </div>
                </div>
              }>
                <span className="text-orange-600 dark:text-orange-400 font-bold border-b border-dotted border-orange-600/50 dark:border-orange-400/50 cursor-help">{formatEUR(row.totalMonthlyNetto)}</span>
              </Tooltip>
             ) : '-'
          )}
          {col.id === 'capital' && <span className="font-medium text-gray-900 dark:text-white">{formatEUR(row.capital)}</span>}
          {col.id === 'planDelta' && (row.planDelta !== null ? <span className={`text-xs font-bold ${row.planDelta >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{formatEUR(row.planDelta, true)}</span> : '-')}
          {col.id === 'actualValue' && <ActualCell actuals={row.actuals} plan={effectivePlan} rowYear={row.year} />}
          {col.id === 'purchasingPower' && <span className="text-blue-600 dark:text-blue-400">{formatEUR(row.purchasingPowerNow)}</span>}
        </td>
      ))}
    </tr>
  );
}

function ActualCell({ actuals, plan, rowYear }) {
  if (!actuals || actuals.length === 0) return <span className="text-gray-400 dark:text-gray-600">-</span>;
  return (
    <div className="flex flex-col gap-1">
      {actuals.map(v => {
        // Robusterer Lookup für Plan-Werte (String-Check für JSON-Objekte)
        const planValue = plan ? (plan[rowYear] || plan[String(rowYear)]) : null;
        const diff = (planValue !== undefined && planValue !== null) ? v.amount - planValue : null;
        
        const statusClass = diff === null 
          ? 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/5' 
          : diff >= 0 
            ? 'bg-green-100 dark:bg-green-600/30 border-green-300 dark:border-green-500/50 shadow-[0_0_12px_rgba(34,197,94,0.3)]' 
            : 'bg-red-100 dark:bg-red-600/30 border-red-300 dark:border-red-500/50 shadow-[0_0_12px_rgba(239,68,68,0.3)]';
        
        return (
          <div key={v.id} className={`text-[10px] p-2 rounded-lg border text-left transition-all duration-300 ${statusClass}`}>
            <div className="text-gray-700 dark:text-gray-200 text-[9px] mb-0.5">{v.month}/{v.year}</div>
            <div className="font-bold text-gray-900 dark:text-white text-[11px]">{formatEUR(v.amount)}</div>
            {diff !== null && (
              <div className={`font-black mt-1 text-[10px] flex items-center gap-1 ${diff >= 0 ? 'text-green-600 dark:text-green-300' : 'text-red-600 dark:text-red-300'}`}>
                {diff >= 0 ? '▲' : '▼'} {formatEUR(diff, true)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ExpandRow({ isVisible, isExpanded, onClick, count, label, colorClass = "text-[#29b6f6] bg-[#29b6f6]/5" }) {
  if (!isVisible) return null;
  return (
    <tr>
      <td colSpan="100%" className="p-0">
        <button onClick={onClick} className={`w-full py-3 flex items-center justify-center gap-2 hover:brightness-125 transition-all text-xs font-medium border-y border-gray-100 dark:border-white/5 ${colorClass}`}>
          {isExpanded ? <><ChevronUp size={14} /> {label} einklappen</> : <><ChevronDown size={14} /> Alle {count} Jahre der {label} zeigen</>}
        </button>
      </td>
    </tr>
  );
}

function TableToolbar({ allColumns, visibleColumns, onToggle, onReset }) {
  return (
    <div className="flex justify-between items-center py-2 px-4 border-b border-gray-300 dark:border-[#333] bg-gray-50 dark:bg-[#252525]">
      <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-widest">Tabellenspalten</span>
      <ColumnConfigurator allColumns={allColumns} visibleColumns={visibleColumns} onToggle={onToggle} onReset={onReset} />
    </div>
  );
}

function MetricBox({ title, value, highlight, color }) {
  return (
    <div className="bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-[#333] rounded-lg p-3 md:p-4 text-center">
      <div className="text-[9px] md:text-[10px] uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1 leading-tight min-h-[2.5em] flex items-center justify-center">{title}</div>
      <div className={`text-sm md:text-xl font-bold ${color ? color : highlight ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-white'}`}>{value}</div>
    </div>
  );
}

function OneTimePaymentForm({ onAdd, startYear, duration }) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [label, setLabel] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !date) return;
    const [year, month] = date.split('-');
    onAdd({ amount: parseFloat(amount), year, month, label: label.trim() });
    setAmount(''); setDate(''); setLabel('');
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="relative">
        <Tag size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Bezeichnung (optional)" className="w-full bg-gray-100 dark:bg-[#2a2a2a] border border-gray-300 dark:border-[#333] rounded pl-8 pr-2 py-1.5 text-gray-900 dark:text-white text-xs focus:border-[#29b6f6] outline-none transition-colors" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Betrag €" className="bg-gray-100 dark:bg-[#2a2a2a] border border-gray-300 dark:border-[#333] rounded px-2 py-1.5 text-gray-900 dark:text-white text-xs focus:border-[#29b6f6] outline-none transition-colors" />
        <input type="month" value={date} min={`${startYear}-01`} max={`${startYear + duration}-12`} onChange={(e) => setDate(e.target.value)} className="bg-gray-100 dark:bg-[#2a2a2a] border border-gray-300 dark:border-[#333] rounded px-2 py-1.5 text-gray-900 dark:text-white text-xs [color-scheme:dark] outline-none transition-colors" />
      </div>
      <button type="submit" className="w-full py-2 bg-[#29b6f6]/10 text-[#29b6f6] hover:bg-[#29b6f6]/20 rounded text-xs border border-[#29b6f6]/20 transition-all font-medium">+ Hinzufügen</button>
    </form>
  );
}

function List({ items, onRemove }) {
  return (
    <div className="mt-4 space-y-2 max-h-48 overflow-y-auto pr-1">
      {items.map(p => (
        <div key={p.id} className="flex items-center justify-between bg-gray-100 dark:bg-[#2a2a2a] p-2 rounded border border-gray-300 dark:border-[#333] text-xs group text-left">
          <div className="flex flex-col gap-0.5">
             <div className="flex items-center gap-2">
               <Calendar size={12} className="text-[#29b6f6]" />
               <span className="text-gray-600 dark:text-gray-400">{p.month}/{p.year}</span>
               {p.label && <span className="bg-gray-200 dark:bg-white/5 px-1.5 py-0.5 rounded text-[10px] text-gray-700 dark:text-gray-300 flex items-center gap-1"><Tag size={10} /> {p.label}</span>}
             </div>
             <div className="text-green-600 dark:text-green-400 font-semibold">{formatEUR(p.amount)}</div>
          </div>
          <button onClick={() => onRemove(p.id)} className="text-gray-500 hover:text-red-600 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={12} /></button>
        </div>
      ))}
    </div>
  );
}

function ActualValueForm({ onAdd }) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !date) return;
    const [year, month] = date.split('-');
    onAdd({ amount: parseFloat(amount), year, month });
    setAmount(''); setDate('');
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Portfoliowert €" className="bg-gray-100 dark:bg-[#2a2a2a] border border-gray-300 dark:border-[#333] rounded px-2 py-1.5 text-gray-900 dark:text-white text-xs focus:border-[#29b6f6] outline-none" />
        <input type="month" value={date} onChange={(e) => setDate(e.target.value)} className="bg-gray-100 dark:bg-[#2a2a2a] border border-gray-300 dark:border-[#333] rounded px-2 py-1.5 text-gray-900 dark:text-white text-xs [color-scheme:dark] outline-none" />
      </div>
      <button type="submit" className="w-full py-2 bg-[#29b6f6]/10 text-[#29b6f6] hover:bg-[#29b6f6]/20 rounded text-xs border border-[#29b6f6]/20 transition-all font-medium">Stand erfassen</button>
    </form>
  );
}

function ActualValueList({ items, plan, onRemove }) {
  return (
    <div className="mt-4 space-y-2 max-h-48 overflow-y-auto pr-1">
      {items.map(v => {
        const planValue = plan ? (plan[v.year] || plan[String(v.year)]) : null;
        const diff = (planValue !== undefined && planValue !== null) ? v.amount - planValue : null;
        
        const statusClass = diff === null 
          ? 'bg-gray-100 dark:bg-[#2a2a2a] border-gray-300 dark:border-[#333]' 
          : diff >= 0 
            ? 'bg-green-100 dark:bg-green-600/30 border-green-300 dark:border-green-500/50 shadow-[0_0_12px_rgba(34,197,94,0.3)]' 
            : 'bg-red-100 dark:bg-red-600/30 border-red-300 dark:border-red-500/50 shadow-[0_0_12px_rgba(239,68,68,0.3)]';

        return (
          <div key={v.id} className={`p-3 rounded-xl border text-xs group text-left transition-all duration-300 ${statusClass}`}>
            <div className="flex justify-between items-start mb-2">
              <span className="text-gray-700 dark:text-gray-200 flex items-center gap-1.5 text-[10px]"><Calendar size={12} className="text-gray-500" /> {v.month}/{v.year}</span>
              <button onClick={() => onRemove(v.id)} className="text-gray-500 hover:text-red-600 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1"><Trash2 size={12} /></button>
            </div>
            <div className="flex justify-between items-end">
              <span className="font-bold text-sm text-gray-900 dark:text-white">{formatEUR(v.amount)}</span>
              {diff !== null && (
                <span className={`font-black text-[10px] px-2 py-0.5 rounded-md flex items-center gap-1 ${diff >= 0 ? 'text-green-600 dark:text-green-300 bg-green-200 dark:bg-green-500/30' : 'text-red-600 dark:text-red-300 bg-red-200 dark:bg-red-500/30'}`}>
                  {diff >= 0 ? '▲' : '▼'} {formatEUR(diff, true)}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ColumnConfigurator({ allColumns, visibleColumns, onToggle, onReset }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => { if (ref.current && !ref.current.contains(event.target)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-1 px-3 py-1 bg-[#29b6f6]/20 text-[#29b6f6] rounded text-xs hover:bg-[#29b6f6]/30 transition-colors"><Settings2 size={14} /> Spalten</button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 p-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded shadow-lg z-40">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 text-left">Sichtbare Spalten</h3>
          <div className="space-y-2 text-left">
            {allColumns.map(col => (
              <div key={col.id} className="flex items-center text-left">
                <input type="checkbox" id={`col-${col.id}`} checked={visibleColumns.includes(col.id)} onChange={() => onToggle(col.id)} disabled={col.alwaysVisible} className="h-4 w-4 text-[#29b6f6] bg-gray-200 dark:bg-gray-700 border-gray-400 dark:border-gray-600 rounded focus:ring-[#29b6f6]" />
                <label htmlFor={`col-${col.id}`} className={`ml-2 text-sm ${col.alwaysVisible ? 'text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>{col.label}</label>
              </div>
            ))}
          </div>
          <button onClick={onReset} className="mt-4 w-full px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">Alle anzeigen</button>
        </div>
      )}
    </div>
  );
}