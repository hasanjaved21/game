import React, { useEffect, useState } from 'react';
import {
  Anchor,
  ArrowLeftRight,
  Bomb,
  Check,
  Crosshair,
  Edit2,
  Handshake,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Team, Union } from '../types/game';

type RosterTab = 'NATIONS' | 'UNIONS' | 'SWAP' | 'NUCLEAR';
export type SwapPhase = 'IDLE' | 'PICK_FIRST' | 'PICK_SECOND';

function getContrastTextColor(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance > 165 ? '#0F172A' : '#FFFFFF';
}

const UNION_COLOR_PRESETS = [
  '#0F172A',
  '#2563EB',
  '#059669',
  '#D97706',
  '#9333EA',
  '#DC2626',
];

interface TeamRosterProps {
  teams: Team[];
  unitCounts: Record<string, number>;
  nonKingLandCounts: Record<string, number>;
  bombCounts: Record<string, number>;
  nukeTargetingTeamId: string | null;
  boatStatus: Record<string, { alive: boolean; passengers: number }>;
  alliances: Record<string, string[]>;
  unions: Union[];
  swapPhase: SwapPhase;
  swapFirstCount: number;
  swapSecondCount: number;
  onSelectTeamUnits: (teamId: string) => void;
  onSelectOrBuyBoat: (teamId: string) => void;
  onBuyBomb: (teamId: string) => void;
  onStartNukeLaunch: (teamId: string) => void;
  onCancelNukeLaunch: () => void;
  onToggleAlliance: (teamA: string, teamB: string) => void;
  onRenameTeam: (teamId: string, newName: string) => void;
  onResetSave: () => void;
  onCreateUnion: (name: string, color: string, memberTeamIds: string[]) => void;
  onToggleUnionMember: (unionId: string, teamId: string) => void;
  onDeleteUnion: (unionId: string) => void;
  onStartSwap: () => void;
  onProceedSwapSecond: () => void;
  onBackSwapFirst: () => void;
  onConfirmSwap: () => void;
  onCancelSwap: () => void;
}

export const TeamRoster: React.FC<TeamRosterProps> = ({
  teams,
  unitCounts,
  nonKingLandCounts,
  bombCounts,
  nukeTargetingTeamId,
  boatStatus,
  alliances,
  unions,
  swapPhase,
  swapFirstCount,
  swapSecondCount,
  onSelectTeamUnits,
  onSelectOrBuyBoat,
  onBuyBomb,
  onStartNukeLaunch,
  onCancelNukeLaunch,
  onToggleAlliance,
  onRenameTeam,
  onResetSave,
  onCreateUnion,
  onToggleUnionMember,
  onDeleteUnion,
  onStartSwap,
  onProceedSwapSecond,
  onBackSwapFirst,
  onConfirmSwap,
  onCancelSwap,
}) => {
  const [activeTab, setActiveTab] = useState<RosterTab>('NATIONS');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [allyDrawerTeamId, setAllyDrawerTeamId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Union creation state
  const [unionName, setUnionName] = useState('');
  const [unionColor, setUnionColor] = useState(UNION_COLOR_PRESETS[1]);
  const [draftMemberIds, setDraftMemberIds] = useState<string[]>([]);

  useEffect(() => {
    if (!confirmReset) return;
    const t = window.setTimeout(() => setConfirmReset(false), 3000);
    return () => window.clearTimeout(t);
  }, [confirmReset]);

  const startEditing = (team: Team) => {
    setEditingId(team.id);
    setEditValue(team.name);
  };

  const commitEdit = (teamId: string) => {
    const trimmed = editValue.trim();
    if (trimmed) {
      onRenameTeam(teamId, trimmed);
    }
    setEditingId(null);
  };

  const handleUnionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = unionName.trim() || `Union ${unions.length + 1}`;
    onCreateUnion(finalName, unionColor, draftMemberIds);
    setUnionName('');
    setDraftMemberIds([]);
    const idx = UNION_COLOR_PRESETS.indexOf(unionColor);
    setUnionColor(
      UNION_COLOR_PRESETS[(idx + 1) % UNION_COLOR_PRESETS.length]
    );
  };

  return (
    <section className="flex flex-1 flex-col bg-white min-h-0">
      {/* Header + Segmented Section Tabs */}
      <div className="border-b border-slate-100 px-4 py-2 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('NATIONS')}
              className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'NATIONS'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nations
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('UNIONS')}
              className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'UNIONS'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unions{unions.length > 0 ? ` (${unions.length})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('SWAP')}
              className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'SWAP'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Swap
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('NUCLEAR')}
              className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'NUCLEAR'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nuclear
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
              } else {
                setConfirmReset(false);
                onResetSave();
              }
            }}
            title="Clear saved progress and start a fresh map"
            className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              confirmReset
                ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            <span>{confirmReset ? 'Confirm?' : 'New Save'}</span>
          </button>
        </div>

        {activeTab === 'NATIONS' && (
          <p className="text-[11px] text-slate-500">
            First boat is free · Replacement boat costs 10 people
          </p>
        )}
      </div>

      {/* TAB 1: NATIONS, BOATS & ALLIES */}
      {activeTab === 'NATIONS' && (
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 px-2 py-1">
          {teams.map((team) => {
            const count = unitCounts[team.id] ?? 0;
            const boat = boatStatus[team.id] ?? {
              alive: false,
              passengers: 0,
            };
            const landCount = Math.max(0, count - boat.passengers);
            const canBuyBoat = !boat.alive && landCount >= 10;
            const teamAllies = alliances[team.id] ?? [];
            const isAllyOpen = allyDrawerTeamId === team.id;
            const teamUnion = unions.find((u) =>
              u.memberTeamIds.includes(team.id)
            );

            return (
              <div key={team.id} className="py-1">
                <div className="group flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-slate-50">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/20"
                      style={{ backgroundColor: team.color }}
                    />

                    <div className="min-w-0 flex-1">
                      {editingId === team.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitEdit(team.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            autoFocus
                            className="h-6 w-full rounded border border-slate-300 px-1.5 text-xs font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => commitEdit(team.id)}
                            className="rounded p-1 text-emerald-700 hover:bg-emerald-50"
                            aria-label="Save name"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectTeamUnits(team.id)}
                            className="truncate text-left text-xs font-bold text-slate-900 hover:underline"
                          >
                            {team.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditing(team)}
                            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-700 transition-opacity"
                            aria-label={`Rename ${team.name}`}
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-slate-500 tabular-nums">
                        <span>{count} pop</span>
                        {(bombCounts[team.id] ?? 0) > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-red-700">
                              {bombCounts[team.id]} nukes
                            </span>
                          </>
                        )}
                        {boat.passengers > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{boat.passengers} on boat</span>
                          </>
                        )}
                        {teamUnion && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans font-semibold text-slate-600 truncate max-w-[90px]">
                              {teamUnion.name}
                            </span>
                          </>
                        )}
                        {teamAllies.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="flex items-center gap-0.5">
                              {teamAllies.map((allyId) => {
                                const ally = teams.find((t) => t.id === allyId);
                                if (!ally) return null;
                                return (
                                  <span
                                    key={allyId}
                                    title={`Allied with ${ally.name}`}
                                    className="inline-block h-2 w-2 rounded-full border border-black/20"
                                    style={{ backgroundColor: ally.color }}
                                  />
                                );
                              })}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectTeamUnits(team.id)}
                      disabled={landCount === 0}
                      title={`Select all ${team.name} circles`}
                      className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35"
                      aria-label={`Select ${team.name} armies`}
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectOrBuyBoat(team.id)}
                      disabled={!boat.alive && !canBuyBoat}
                      title={
                        boat.alive
                          ? `Select ${team.name} boat`
                          : canBuyBoat
                          ? `Build new ${team.name} boat (costs 10 people)`
                          : `Need 10 people on land to build a boat (${landCount}/10)`
                      }
                      className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        boat.alive
                          ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                          : canBuyBoat
                          ? 'border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100'
                          : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Anchor className="h-3 w-3" />
                      <span>{boat.alive ? 'Boat' : 'Boat (10)'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setAllyDrawerTeamId(isAllyOpen ? null : team.id)
                      }
                      title={`Make allies for ${team.name}`}
                      className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        isAllyOpen
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Handshake className="h-3 w-3" />
                      <span>Ally</span>
                    </button>
                  </div>
                </div>

                {/* Inline Ally Selector Drawer */}
                {isAllyOpen && (
                  <div className="mx-2.5 mt-1 mb-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <div className="mb-1.5 text-[11px] font-semibold text-slate-600">
                      Toggle allies for {team.name} (allies never attack each
                      other):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {teams
                        .filter((other) => other.id !== team.id)
                        .map((other) => {
                          const isAllied = teamAllies.includes(other.id);
                          return (
                            <button
                              key={other.id}
                              type="button"
                              onClick={() =>
                                onToggleAlliance(team.id, other.id)
                              }
                              className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                isAllied
                                  ? 'border-slate-900 bg-slate-900 text-white'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-white/40"
                                style={{ backgroundColor: other.color }}
                              />
                              <span>{other.name}</span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: UNIONS */}
      {activeTab === 'UNIONS' && (
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          <form
            onSubmit={handleUnionSubmit}
            className="space-y-2 border-b border-slate-100 pb-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">
                Make a Union
              </span>
              <div className="flex items-center gap-1">
                {UNION_COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setUnionColor(c)}
                    aria-label={`Select union color ${c}`}
                    className={`h-3.5 w-3.5 rounded-full border transition-transform ${
                      unionColor === c
                        ? 'scale-115 border-slate-900 ring-2 ring-slate-900/20'
                        : 'border-black/20'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={unionName}
                onChange={(e) => setUnionName(e.target.value)}
                placeholder={`Union ${unions.length + 1} name…`}
                maxLength={24}
                className="h-8 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-8 items-center gap-1 rounded-md bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Create
              </button>
            </div>

            <div className="text-[11px] text-slate-500">
              Select countries to include (or toggle members below after
              creating):
            </div>

            <div className="flex flex-wrap gap-1.5">
              {teams.map((t) => {
                const picked = draftMemberIds.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      setDraftMemberIds((prev) =>
                        prev.includes(t.id)
                          ? prev.filter((id) => id !== t.id)
                          : [...prev, t.id]
                      )
                    }
                    className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      picked
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/40"
                      style={{ backgroundColor: t.color }}
                    />
                    <span>{t.name}</span>
                  </button>
                );
              })}
            </div>
          </form>

          {unions.length === 0 ? (
            <p className="py-2 text-center text-xs text-slate-500">
              No unions yet. Countries in the same union can transfer their 1st
              spin turn to any union teammate.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {unions.map((union) => {
                const members = teams.filter((t) =>
                  union.memberTeamIds.includes(t.id)
                );
                return (
                  <div key={union.id} className="py-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border border-black/20"
                          style={{ backgroundColor: union.color }}
                        />
                        <span className="truncate text-xs font-bold text-slate-900">
                          {union.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                          {members.length} countries
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteUnion(union.id)}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${union.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {teams.map((t) => {
                        const inThisUnion = union.memberTeamIds.includes(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => onToggleUnionMember(union.id, t.id)}
                            className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                              inThisUnion
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-white/40"
                              style={{ backgroundColor: t.color }}
                            />
                            <span>{t.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INTERACTIVE SWAP */}
      {activeTab === 'SWAP' && (
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900">
              Swap Team Members
            </h3>
            <p className="mt-1 text-[11px] text-slate-500">
              Click Swap, pick the 1st team members on the map, click Select
              Second, pick the 2nd team members, then click OK to Swap.
            </p>
          </div>

          {swapPhase === 'IDLE' && (
            <button
              type="button"
              onClick={onStartSwap}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Swap</span>
            </button>
          )}

          {swapPhase === 'PICK_FIRST' && (
            <div className="space-y-2.5 border-t border-slate-100 pt-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-blue-700">
                  Step 1 · Select 1st team members on map
                </span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {swapFirstCount} picked
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={swapFirstCount === 0}
                  onClick={onProceedSwapSecond}
                  className="flex-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                >
                  Select Second ({swapFirstCount})
                </button>
                <button
                  type="button"
                  onClick={onCancelSwap}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {swapPhase === 'PICK_SECOND' && (
            <div className="space-y-2.5 border-t border-slate-100 pt-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-orange-700">
                  Step 2 · Select 2nd team members on map
                </span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {swapFirstCount} ⇄ {swapSecondCount}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={swapSecondCount === 0}
                  onClick={onConfirmSwap}
                  className="flex-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                >
                  OK to Swap ({swapFirstCount} ⇄ {swapSecondCount})
                </button>
                <button
                  type="button"
                  onClick={onBackSwapFirst}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={onCancelSwap}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {/* TAB 4: NUCLEAR BOMBS */}
      {activeTab === 'NUCLEAR' && (
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 px-2 py-1">
          <div className="px-2.5 py-1.5 text-[11px] text-slate-500">
            1 nuclear bomb = 10 non-King people · Blast destroys 6–10 nearby
            enemies
          </div>

          {teams.map((team) => {
            const bombs = bombCounts[team.id] ?? 0;
            const spendable = nonKingLandCounts[team.id] ?? 0;
            const canBuy = spendable >= 10;
            const isTargeting = nukeTargetingTeamId === team.id;

            return (
              <div
                key={team.id}
                className="flex items-center justify-between gap-2 px-2.5 py-2 transition-colors hover:bg-slate-50"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/20"
                    style={{ backgroundColor: team.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-slate-900">
                      {team.name}
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500 tabular-nums">
                      <span className="font-semibold text-slate-800">
                        {bombs} {bombs === 1 ? 'nuke' : 'nukes'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{spendable} ready</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => onBuyBomb(team.id)}
                    title={
                      canBuy
                        ? `Buy 1 nuclear bomb for ${team.name} (costs 10 people)`
                        : `Need 10 non-King people on land (${spendable}/10)`
                    }
                    className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                      canBuy
                        ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                        : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    Buy (10)
                  </button>

                  {isTargeting ? (
                    <button
                      type="button"
                      onClick={onCancelNukeLaunch}
                      className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100 whitespace-nowrap"
                    >
                      Cancel
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={bombs <= 0}
                      onClick={() => onStartNukeLaunch(team.id)}
                      title={
                        bombs > 0
                          ? `Select target on map to launch ${team.name} nuclear bomb`
                          : `Buy a nuclear bomb first`
                      }
                      style={
                        bombs > 0
                          ? {
                              backgroundColor: team.color,
                              color: getContrastTextColor(team.color),
                            }
                          : undefined
                      }
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-opacity whitespace-nowrap ${
                        bombs > 0
                          ? 'shadow-xs hover:opacity-90'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Bomb className="h-3 w-3" />
                      <span>Launch</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
