# etf_sim

Dieses Projekt ist eine Simulation für ETFs, die Benutzern helfen soll, ihren ETF-Sparplan und ihre Rentenphase zu prognostizieren.

## Funktionen

*   **ETF-Sparplan & Rentenphasen-Prognose**: Bietet eine detaillierte Simulation der Entwicklung eines ETF-Sparplans über Anspar- und Auszahlungsphasen hinweg.
*   **Anpassbare Parameter**: Benutzer können verschiedene Parameter wie Startkapital, monatliche Einzahlungen, erwartete Renditen, Inflationsrate, Dauer der Anspar- und Auszahlungsphasen sowie Steuersätze anpassen.
*   **Einmalzahlungen**: Möglichkeit, einmalige Ein- oder Auszahlungen zu bestimmten Zeitpunkten hinzuzufügen.
*   **Referenzplan-Vergleich**: Benutzer können einen Plan "fixieren" und die aktuelle Simulation damit vergleichen, um Abweichungen zu erkennen.
*   **Erfassung realer Depotstände**: Die Anwendung ermöglicht die Eingabe tatsächlicher Depotstände, um die Prognose mit der Realität abzugleichen und Abweichungen zu visualisieren.
*   **Integration weiterer Renten**: Berücksichtigt die gesetzliche Rente, betriebliche und private Altersvorsorge in der Gesamtrentenberechnung.
*   **Kaufkraftberechnung**: Zeigt die Kaufkraft des Kapitals und der Renten unter Berücksichtigung der Inflation an.
*   **Dynamische Tabellenansicht**: Eine detaillierte Jahresübersicht mit anpassbaren Spalten (z.B. Ein-/Auszahlungen, Rendite, Kapital, Kaufkraft).
*   **Persistenz**: Alle Eingaben und Einstellungen werden lokal im Browser gespeichert.
*   **Drag-and-Drop Sidebar**: Die Abschnitte in der Seitenleiste können per Drag-and-Drop neu angeordnet werden.

## Installation

Um die Projektabhängigkeiten zu installieren, führen Sie aus:

```bash
npm install
# oder
yarn install
```

## Nutzung

Um den Entwicklungsserver zu starten, führen Sie aus:

```bash
npm start
# oder
yarn start
```

Dies öffnet die Anwendung in Ihrem Browser unter `http://localhost:3000`.
