import React from 'react';
import { Trash2 } from 'lucide-react';
import { NodeData } from '../../types';
import { NodeConfig } from '../../config/nodes';

interface NodeComponentProps {
  node: NodeData;
  layout: 'free' | 'vertical' | 'horizontal';
  onMouseDown: (e: React.MouseEvent, id: string) => void;
  onDelete: (id: string) => void;
  onUpdateCase: (nodeId: string, index: number, value: string) => void;
  onRemoveCase: (nodeId: string, index: number) => void;
  onAddCase: (nodeId: string) => void;
  onInputMouseUp: (e: React.MouseEvent, nodeId: string, handleId: string) => void;
  onOutputMouseDown: (e: React.MouseEvent, nodeId: string, handleId: string) => void;
}

export const NodeComponent: React.FC<NodeComponentProps> = ({
  node,
  layout,
  onMouseDown,
  onDelete,
  onUpdateCase,
  onRemoveCase,
  onAddCase,
  onInputMouseUp,
  onOutputMouseDown
}) => {
  const config = NodeConfig[node.type];
  const Icon = config.icon;
  
  let outputs = config.outputs;
  if (node.type === 'switch') {
    outputs = (node.data?.cases || []).map((c: string, i: number) => ({
      id: `case-${i}`,
      label: c
    }));
  }

  return (
    <div 
      id={`node-${node.id}`}
      className="absolute bg-white rounded-lg shadow-md border border-gray-200 w-48 select-none flex flex-col z-20"
      style={{ left: node.x, top: node.y }}
    >
      {/* Header */}
      <div 
        className={`flex items-center justify-between px-3 py-2 rounded-t-lg text-white cursor-grab active:cursor-grabbing ${config.color}`}
        onMouseDown={(e) => onMouseDown(e, node.id)}
      >
        <div className="flex items-center gap-2">
          <Icon size={16} />
          <span className="text-sm font-medium">{config.label}</span>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(node.id); }} 
          className="hover:bg-white/20 p-1 rounded transition-colors"
          title="Delete Node"
        >
          <Trash2 size={14} />
        </button>
      </div>
      
      {/* Body */}
      <div className="p-4 bg-white rounded-b-lg relative min-h-[80px] flex flex-col justify-center">
        <div className="text-xs text-gray-400 font-mono text-center absolute top-2 left-0 right-0">ID: {node.id}</div>
        
        {node.type === 'switch' && (
          <div className="mt-4 flex flex-col gap-2 z-10 relative">
            {(node.data?.cases || []).map((c: string, i: number) => (
              <div key={i} className="flex items-center gap-1">
                <input 
                  type="text" 
                  value={c} 
                  onChange={(e) => onUpdateCase(node.id, i, e.target.value)}
                  className="text-xs border border-gray-300 rounded px-1.5 py-1 w-full focus:outline-none focus:border-purple-500"
                />
                <button 
                  onClick={() => onRemoveCase(node.id, i)} 
                  className="text-red-500 hover:bg-red-50 rounded p-1 transition-colors"
                  title="Remove Case"
                >
                  <Trash2 size={12}/>
                </button>
              </div>
            ))}
            <button 
              onClick={() => onAddCase(node.id)}
              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded py-1.5 px-2 mt-1 font-medium transition-colors"
            >
              + Add Case
            </button>
          </div>
        )}

        {/* Inputs */}
        <div className={`absolute ${layout === 'vertical' ? '-top-[50px] left-0 right-0 flex-row' : '-left-3 top-0 bottom-0 flex-col'} flex justify-center gap-6`}>
          {config.inputs.map(input => (
            <div key={input.id} className={`relative flex items-center ${layout === 'vertical' ? 'justify-center' : ''}`}>
              <div 
                id={`in-${node.id}-${input.id}`}
                className="w-6 h-6 bg-white border-2 border-gray-300 rounded-full cursor-crosshair hover:bg-blue-50 hover:border-blue-500 transition-colors z-30 flex items-center justify-center shadow-sm"
                onMouseUp={(e) => onInputMouseUp(e, node.id, input.id)}
                title={input.label || "Connect Input"}
              >
                <div className="w-2 h-2 bg-gray-300 rounded-full pointer-events-none" />
              </div>
              {input.label && (
                <span className={`absolute ${layout === 'vertical' ? 'top-8' : 'left-8'} text-xs font-medium text-gray-600 whitespace-nowrap`}>
                  {input.label}
                </span>
              )}
            </div>
          ))}
        </div>
        
        {/* Outputs */}
        <div className={`absolute ${layout === 'vertical' ? '-bottom-3 left-0 right-0 flex-row' : '-right-3 top-0 bottom-0 flex-col'} flex justify-center gap-6`}>
          {outputs.map(output => (
            <div key={output.id} className={`relative flex items-center ${layout === 'vertical' ? 'justify-center' : 'justify-end'}`}>
              {output.label && (
                <span className={`absolute ${layout === 'vertical' ? 'bottom-8' : 'right-8'} text-xs font-medium text-gray-600 whitespace-nowrap`}>
                  {output.label}
                </span>
              )}
              <div 
                id={`out-${node.id}-${output.id}`}
                className="w-6 h-6 bg-white border-2 border-gray-300 rounded-full cursor-crosshair hover:bg-blue-50 hover:border-blue-500 transition-colors z-30 flex items-center justify-center shadow-sm"
                onMouseDown={(e) => onOutputMouseDown(e, node.id, output.id)}
                title={output.label || "Drag to Connect"}
              >
                <div className="w-2 h-2 bg-gray-300 rounded-full pointer-events-none" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
