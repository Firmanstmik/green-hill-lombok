import { createContext, useContext } from 'react';
import type { TurnPhase, TurnTiming } from '@/components/pageturn/usePageTurn';

export const ADMIN_TURN: TurnTiming = { close: 150, least: 620, open: 300 };

/** Where the admin is going, which is ahead of the page still on screen while it turns. */
export const AdminTurnContext = createContext<{ phase: TurnPhase; going: string }>({ phase: 'idle', going: '' });
export const useAdminTurn = () => useContext(AdminTurnContext);
