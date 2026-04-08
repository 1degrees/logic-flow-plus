/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GripVertical } from 'lucide-react';
import { NodeData, ConnectionData, NodeType, LineStyleConfig, CanvasConfig } from './types';
import { NodeConfig } from './config/nodes';
import { Canvas } from './components/canvas/Canvas';
import { TopToolbar } from './components/topToolBar';

export default function App() {
  const [nodes, setNodes] = useState<NodeData[]>([]);
  const [connections, setConnections] = useState<ConnectionData[]>([]);
  const [lineStyle, setLineStyle] = useState<LineStyleConfig>({
    color: '#94a3b8',
    thickness: 2,
    animated: false,
    style: 'solid',
    layoutDirection: 'auto'
  });
  const [canvasConfig, setCanvasConfig] = useState<CanvasConfig>({
    gridColor: '#e5e7eb',
    layout: 'free'
  });

  const applyLayout = () => {
    if (canvasConfig.layout === 'free') return;
    
    setNodes(prev => {
      if (prev.length === 0) return prev;
      const newNodes = [...prev];
      
      if (canvasConfig.layout === 'vertical') {
        newNodes.sort((a, b) => a.y - b.y || a.x - b.x);
        let currentY = newNodes[0].y;
        const alignX = newNodes[0].x;
        newNodes.forEach(node => {
          const el = document.getElementById(`node-${node.id}`);
          const height = el ? el.offsetHeight : 100;
          node.y = currentY;
          node.x = alignX;
          currentY += height + 40;
        });
      } else if (canvasConfig.layout === 'horizontal') {
        newNodes.sort((a, b) => a.x - b.x || a.y - b.y);
        let currentX = newNodes[0].x;
        const alignY = newNodes[0].y;
        newNodes.forEach(node => {
          const el = document.getElementById(`node-${node.id}`);
          const width = el ? el.offsetWidth : 192;
          node.x = currentX;
          node.y = alignY;
          currentX += width + 40;
        });
      }
      return newNodes;
    });
  };

  React.useEffect(() => {
    applyLayout();
  }, [canvasConfig.layout]);

  const handleDragStart = (e: React.DragEvent, type: NodeType) => {
    e.dataTransfer.setData('nodeType', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDeleteNode = (id: string) => {
    setNodes(prev => prev.filter(n => n.id !== id));
    setConnections(prev => prev.filter(c => c.fromNode !== id && c.toNode !== id));
  };

  const handleDeleteConnection = (id: string) => {
    setConnections(prev => prev.filter(c => c.id !== id));
  };

  const handleAddCase = (nodeId: string) => {
    setNodes(prev => prev.map(n => {
      if (n.id === nodeId && n.type === 'switch') {
        const cases = n.data?.cases || [];
        return { ...n, data: { ...n.data, cases: [...cases, `Case ${cases.length + 1}`] } };
      }
      return n;
    }));
  };

  const handleUpdateCase = (nodeId: string, index: number, value: string) => {
    setNodes(prev => prev.map(n => {
      if (n.id === nodeId && n.type === 'switch') {
        const cases = [...(n.data?.cases || [])];
        cases[index] = value;
        return { ...n, data: { ...n.data, cases } };
      }
      return n;
    }));
  };

  const handleRemoveCase = (nodeId: string, index: number) => {
    setNodes(prev => prev.map(n => {
      if (n.id === nodeId && n.type === 'switch') {
        const cases = [...(n.data?.cases || [])];
        cases.splice(index, 1);
        return { ...n, data: { ...n.data, cases } };
      }
      return n;
    }));
    // Also remove connections from this case
    setConnections(prev => prev.filter(c => !(c.fromNode === nodeId && c.fromHandle === `case-${index}`)));
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-gray-50 text-gray-900 overflow-hidden font-sans">
      <TopToolbar 
        lineStyle={lineStyle} 
        onChange={setLineStyle} 
        canvasConfig={canvasConfig}
        onCanvasChange={setCanvasConfig}
      />
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 shadow-sm flex flex-col z-10 shrink-0">
          <div className="p-4 border-b border-gray-100">
            <h1 className="text-lg font-semibold tracking-tight">Logic Editor</h1>
            <p className="text-xs text-gray-500 mt-1">Drag nodes to canvas</p>
          </div>
          <div className="p-4 flex flex-col gap-3 flex-1 overflow-y-auto">
            {(Object.entries(NodeConfig) as [NodeType, typeof NodeConfig[NodeType]][]).map(([type, config]) => {
              const Icon = config.icon;
              return (
                <div
                  key={type}
                  draggable
                  onDragStart={(e) => handleDragStart(e, type)}
                  className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg cursor-grab active:cursor-grabbing hover:bg-gray-100 transition-colors"
                >
                  <div className={`p-2 rounded-md text-white ${config.color}`}>
                    <Icon size={18} />
                  </div>
                  <span className="font-medium text-sm">{config.label}</span>
                  <GripVertical size={16} className="ml-auto text-gray-400" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Canvas */}
        <Canvas
          nodes={nodes}
          connections={connections}
          onNodesChange={setNodes}
          onConnectionsChange={setConnections}
          onDeleteNode={handleDeleteNode}
          onDeleteConnection={handleDeleteConnection}
          onAddCase={handleAddCase}
          onUpdateCase={handleUpdateCase}
          onRemoveCase={handleRemoveCase}
          lineStyle={lineStyle}
          canvasConfig={canvasConfig}
          onLayoutTrigger={applyLayout}
        />
      </div>
    </div>
  );
}
