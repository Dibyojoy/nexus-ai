/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'user' | 'assistant' | 'system';

export type PersonaType = 'default' | 'engineer' | 'mentor' | 'cyberpunk' | 'executive' | 'creative';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  persona: PersonaType;
}
