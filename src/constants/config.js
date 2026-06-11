export const DEFAULTS = {
  currentAge: 30,
  startYear: 2025,
  inflationRate: 2.0,
  startCapital: 10000,
  monthlySavings: 250,
  yearlyOneTimeInvestment: 2000,
  yieldSavings: 6.0,
  durationSavings: 30,
  // Payout Strategy
  payoutStrategy: 'yieldOnly', // 'yieldOnly', 'fixedAmount', 'fixedPercentage'
  yieldPayoutRatio: 100, // formerly payoutRatio
  fixedPayoutAmount: 1500, // monthly amount
  fixedPayoutPercentage: 4.0, // annual percentage of capital
  yieldPayout: 5.0,
  durationPayout: 25,
  taxRate: 26.375,
  taxExemption: 30,
  oneTimePayments: [],
  plan: null,
  actualValues: [],
  // New: Additional Retirement Income
  statutoryPension: 0,
  pensionStatementYear: 2025,
  pensionIncreaseRate: 1.0, // Expected yearly increase of statutory pension
  companyPension: 0,
  privatePension: 0,
  // Advanced Settings
  pensionKvRate: 8.1,
  pensionPvRate: 3.4,
  pensionTaxRate: 15.0
};

export const HELP_TEXTS = {
  currentAge: "Dein jetziges Alter zu Beginn der Simulation.",
  startYear: "Das Jahr, in dem die erste Einzahlung bzw. Berechnung erfolgt.",
  inflationRate: "Durchschnittliche Geldentwertung pro Jahr. Reduziert die reale Kaufkraft.",
  startCapital: "Einmaliger Betrag, der zu Beginn bereits im Depot liegt.",
  monthlySavings: "Regelmäßige Einzahlung in das Depot am Anfang jedes Monats.",
  yearlyOneTimeInvestment: "Zusätzliche Einzahlung, die einmal pro Jahr am Ende erfolgt (z. B. Bonus).",
  yieldSavings: "Erwartete durchschnittliche Rendite p.a. während des Vermögensaufbaus.",
  durationSavings: "Anzahl der Jahre, über die Vermögen aufgebaut wird.",
  payoutStrategy: "Wähle, wie das Kapital in der Auszahlungsphase entnommen werden soll.",
  payoutStrategyYieldOnly: "Es wird nur ein bestimmter Prozentsatz der jährlich erwirtschafteten Rendite entnommen. Das ursprüngliche Kapital bleibt dabei (idealerweise) erhalten.",
  payoutStrategyFixedAmount: "Es wird ein fester monatlicher Betrag entnommen, der jährlich um die Inflationsrate angepasst wird, um die Kaufkraft zu erhalten.",
  payoutStrategyFixedPercentage: "Es wird ein fester Prozentsatz des aktuellen Depotwerts pro Jahr entnommen (z.B. die 4%-Regel). Die Entnahme passt sich so der Marktentwicklung an.",
  yieldPayoutRatio: "Wie viel Prozent der jährlich erwirtschafteten Rendite entnommen werden (z. B. 100% = Kapitalerhalt).",
  fixedPayoutAmount: "Der monatliche Betrag, der in der Auszahlungsphase entnommen werden soll (wird inflationsbereinigt).",
  fixedPayoutPercentage: "Der jährliche Prozentsatz des aktuellen Depotwerts, der entnommen werden soll (z.B. 4%-Regel).",
  yieldPayout: "Erwartete Rendite während der Auszahlungsphase (meist konservativer gewählt).",
  durationPayout: "Anzahl der Jahre, in denen die Rente ausgezahlt werden soll.",
  taxRate: "Abgeltungsteuer (25%) + Soli (5,5% von der Steuer) = 26,375%. Ohne Kirchensteuer.",
  taxExemption: "Teilfreistellung: Bei Aktien-ETFs bleiben 30% der Gewinne steuerfrei (Vorbelastung auf Fondsebene).",
  oneTimePayments: "Plane gezielte Zusatzeinzahlungen zu einem bestimmten Zeitpunkt (z.B. Erbschaft, fällige Versicherung).",
  planComparison: "Fixiere deinen aktuellen Entwurf als 'Plan'. Spätere Anpassungen zeigen dir dann die Abweichung (Delta) zum ursprünglichen Ziel.",
  actualValues: "Erfasse deine echten Depotwerte zu bestimmten Zeitpunkten, um zu sehen, wie du aktuell im Vergleich zu deinem Plan stehst.",
  statutoryPension: "Dein voraussichtlicher monatlicher Rentenanspruch laut letztem Rentenbescheid.",
  pensionStatementYear: "Das Jahr, in dem dein Rentenbescheid ausgestellt wurde.",
  pensionIncreaseRate: "Voraussichtliche jährliche Rentenanpassung (Steigerung) der gesetzlichen Rente.",
  companyPension: "Monatliche betriebliche Altersvorsorge, die ab Rentenbeginn gezahlt wird.",
  privatePension: "Monatliche private Rentenversicherung (z.B. Riester, Rürup), die ab Rentenbeginn gezahlt wird.",
  pensionKvRate: "Beitragssatz zur Krankenversicherung der Rentner (KVdR).",
  pensionPvRate: "Beitragssatz zur Pflegeversicherung für Rentner.",
  pensionTaxRate: "Vereinfachter Steuersatz auf den steuerpflichtigen Teil der Rente."
};