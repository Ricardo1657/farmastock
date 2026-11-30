import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from 'react';
import { farmaReducer, initialFarmaState, type FarmaAction, type FarmaState } from './farmaReducer';

type FarmaContextValue = FarmaState & { dispatch: Dispatch<FarmaAction> };
const FarmaContext = createContext<FarmaContextValue | null>(null);

/** Estado LOCAL compartido por las pantallas /clientes y /ventas (vive en memoria). */
export function FarmaProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(farmaReducer, initialFarmaState);
  return <FarmaContext.Provider value={{ ...state, dispatch }}>{children}</FarmaContext.Provider>;
}

export function useFarma(): FarmaContextValue {
  const contexto = useContext(FarmaContext);
  if (!contexto) throw new Error('useFarma requiere FarmaProvider en _layout.tsx');
  return contexto;
}
