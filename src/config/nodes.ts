import { GitBranch, Repeat, CheckSquare } from 'lucide-react';
import { NodeType, NodeConfigType } from '../types';

export const NodeConfig: Record<NodeType, NodeConfigType> = {
  'if': { 
    type: 'if',
    color: 'bg-amber-500', icon: GitBranch, label: 'If Condition',
    inputs: [{ id: 'in' }],
    outputs: [{ id: 'true', label: 'If' }, { id: 'false', label: 'Else' }]
  },
  'switch': { 
    type: 'switch',
    color: 'bg-purple-500', icon: GitBranch, label: 'Switch Case',
    inputs: [{ id: 'in' }],
    outputs: [] // Outputs are dynamic
  },
  'loop': { 
    type: 'loop',
    color: 'bg-blue-500', icon: Repeat, label: 'Loop',
    inputs: [{ id: 'in' }],
    outputs: [{ id: 'out' }]
  },
  'task': { 
    type: 'task',
    color: 'bg-emerald-500', icon: CheckSquare, label: 'Task',
    inputs: [{ id: 'in' }],
    outputs: [{ id: 'out' }]
  },
};
