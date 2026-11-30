import React, { useState } from 'react';
import {
  Printer,
  Thermometer,
  Disc,
  AlertTriangle,
  CheckCircle2,
  Activity,
  RefreshCw,
  Layers,
  Clock
} from 'lucide-react';

export interface PrinterTelemetry {
  state: 'printing' | 'idle' | 'paused' | 'error' | 'offline';
  nozzleTemp: number;
  targetNozzleTemp: number;
  bedTemp: number;
  targetBedTemp: number;
  filamentDetected: boolean;
  filamentType: string;
  progress: number;
  currentFile: string;
  timeRemaining: string;
  errorMessage?: string;
}

// Przykładowe dane do podmiany przez backend (FastAPI)
const mockNormalState: PrinterTelemetry = {
  state: 'printing',
  nozzleTemp: 220,
  targetNozzleTemp: 220,
  bedTemp: 60,
  targetBedTemp: 60,
  filamentDetected: true,
  filamentType: 'Hyper PLA (Czarny)',
  progress: 68,
  currentFile: 'obudowa_sterownika_v2.gcode',
  timeRemaining: '1h 14m'
};

const mockErrorState: PrinterTelemetry = {
  state: 'paused',
  nozzleTemp: 215,
  targetNozzleTemp: 220,
  bedTemp: 60,
  targetBedTemp: 60,
  filamentDetected: false,
  filamentType: 'Hyper PLA (Czarny)',
  progress: 68,
  currentFile: 'obudowa_sterownika_v2.gcode',
  timeRemaining: 'Wstrzymano',
  errorMessage: 'Czujnik wykrył koniec filamentu. Uzupełnij szpulę i wznów wydruk na ekranie drukarki.'
};

export const PrinterStatusPage: React.FC = () => {
  // Stan symulacji - docelowo dane będą przychodzić z API
  const [isSimulatingError, setIsSimulatingError] = useState(false);
  const telemetry = isSimulatingError ? mockErrorState : mockNormalState;

  const hasProblem = !telemetry.filamentDetected || telemetry.state === 'error' || telemetry.state === 'offline';

  return (
    <div className="space-y-6">
      {/* Nagłówek + przełącznik testowy dla Ciebie */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Printer className="w-7 h-7 text-blue-500" />
            Status Drukarki — Creality K1 Max
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Podgląd telemetrii na żywo, temperatur głowicy oraz czujnika filamentu.
          </p>
        </div>

        {/* Przycisk do testowania widoku awarii na froncie */}
        <button
          onClick={() => setIsSimulatingError(!isSimulatingError)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
            isSimulatingError
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
              : 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{isSimulatingError ? 'Przywróć normalną pracę (Mock)' : 'Symuluj brak filamentu (Mock)'}</span>
        </button>
      </div>

      {/* Baner alarmowy (pokazuje się tylko gdy jest problem) */}
      {hasProblem && (
        <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/40 flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-red-500/20 text-red-400 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-red-400">
              {!telemetry.filamentDetected ? 'Wykryto brak filamentu!' : 'Błąd pracy drukarki'}
            </h3>
            <p className="text-sm text-slate-300 mt-1">
              {telemetry.errorMessage || 'Drukarka zgłosiła problem techniczny wymagający interwencji operatora.'}
            </p>
          </div>
        </div>
      )}

      {/* Główne kafelki statusu */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Status ogólny */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase mb-3">
            <span>Stan maszyny</span>
            <Activity className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className={`w-3 h-3 rounded-full ${hasProblem ? 'bg-red-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`} />
            <span className="text-xl font-bold text-white capitalize">
              {telemetry.state === 'printing' && 'Drukowanie'}
              {telemetry.state === 'paused' && 'Wstrzymano'}
              {telemetry.state === 'idle' && 'Gotowa'}
              {telemetry.state === 'error' && 'Błąd'}
              {telemetry.state === 'offline' && 'Offline'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2 truncate">{telemetry.currentFile}</p>
        </div>

        {/* Czujnik filamentu */}
        <div className={`bg-slate-900 border p-5 rounded-2xl transition-colors ${
          telemetry.filamentDetected ? 'border-slate-800' : 'border-red-500/50 bg-red-950/10'
        }`}>
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase mb-3">
            <span>Czujnik filamentu</span>
            <Disc className={`w-4 h-4 ${telemetry.filamentDetected ? 'text-emerald-400' : 'text-red-400'}`} />
          </div>
          <div className="flex items-center gap-2">
            {telemetry.filamentDetected ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span className="text-xl font-bold text-emerald-400">Załadowany</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                <span className="text-xl font-bold text-red-400">Brak materiału</span>
              </>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-2">Materiał: {telemetry.filamentType}</p>
        </div>

        {/* Temperatura dyszy */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase mb-3">
            <span>Temperatura dyszy</span>
            <Thermometer className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-xl font-bold text-white">
            {telemetry.nozzleTemp}°C <span className="text-sm font-normal text-slate-500">/ {telemetry.targetNozzleTemp}°C</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Hotend K1 Max (Ceramiczny)</p>
        </div>

        {/* Temperatura stołu */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase mb-3">
            <span>Temperatura stołu</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-white">
            {telemetry.bedTemp}°C <span className="text-sm font-normal text-slate-500">/ {telemetry.targetBedTemp}°C</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Stół roboczy 300×300 mm</p>
        </div>
      </div>

      {/* Pasek postępu aktualnego wydruku */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Postęp bieżącego zlecenia</h3>
            <p className="text-xs text-slate-400 mt-0.5">Plik: <span className="text-slate-200 font-mono">{telemetry.currentFile}</span></p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
            <Clock className="w-4 h-4 text-blue-400" />
            <span>Pozostało: <strong className="text-white">{telemetry.timeRemaining}</strong></span>
          </div>
        </div>

        <div className="w-full bg-slate-950 rounded-full h-3.5 border border-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              hasProblem ? 'bg-red-500' : 'bg-gradient-to-r from-blue-600 to-cyan-400'
            }`}
            style={{ width: `${telemetry.progress}%` }}
          />
        </div>

        <div className="flex justify-between text-xs text-slate-400">
          <span>Ukończono: <strong className="text-white">{telemetry.progress}%</strong></span>
          <span>Kontrakt API: <code className="text-cyan-400">GET /api/printer/status</code></span>
        </div>
      </div>
    </div>
  );
};