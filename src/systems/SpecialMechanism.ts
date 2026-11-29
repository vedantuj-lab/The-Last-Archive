import React from 'react';
import { SpecialMechanismState } from './SaveSystem';

export interface SpecialMechanismPlugin {
  id: string;
  name: string;
  description: string;
  onActivate?: (state: SpecialMechanismState) => SpecialMechanismState;
  renderHudBadge?: (state: SpecialMechanismState) => React.ReactNode;
  renderInteractiveModal?: (
    state: SpecialMechanismState,
    updateState: (patch: Partial<SpecialMechanismState>) => void,
    close: () => void
  ) => React.ReactNode;
}

class SpecialMechanismRegistry {
  private plugin: SpecialMechanismPlugin | null = null;

  register(plugin: SpecialMechanismPlugin): void {
    this.plugin = plugin;
  }

  getActive(): SpecialMechanismPlugin | null {
    return this.plugin;
  }
}

export const specialMechanismRegistry = new SpecialMechanismRegistry();
