import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { NodeData, ConnectionData, NodeType, LineStyleConfig, CanvasConfig } from '../../types';
import { NodeComponent } from '../nodes/NodeComponent';
import { ConnectionLine } from '../connections/ConnectionLine';
import { TempConnectionLine } from '../connections/TempConnectionLine';

interface CanvasProps {
  nodes: NodeData[];
  connections: ConnectionData[];
  onNodesChange: (nodes: NodeData[] | ((prev: NodeData[]) => NodeData[])) => void;
  onConnectionsChange: (connections: ConnectionData[] | ((prev: ConnectionData[]) => ConnectionData[])) => void;
  onDeleteNode: (id: string) => void;
  onDeleteConnection: (id: string) => void;
  onAddCase: (nodeId: string) => void;
  onUpdateCase: (nodeId: string, index: number, value: string) => void;
  onRemoveCase: (nodeId: string, index: number) => void;
  lineStyle: LineStyleConfig;
  canvasConfig: CanvasConfig;
  onLayoutTrigger?: () => void;
}

export const Canvas: React.FC<CanvasProps> = ({
  nodes,
  connections,
  onNodesChange,
  onConnectionsChange,
  onDeleteNode,
  onDeleteConnection,
  onAddCase,
  onUpdateCase,
  onRemoveCase,
  lineStyle,
  canvasConfig,
  onLayoutTrigger
}) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [connectingFrom, setConnectingFrom] = useState<{nodeId: string, handleId: string} | null>(null);
  const [mousePos, setMousePos] = useState<[number, number]>([0, 0]);

  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const transformRef = useRef(transform);

  useEffect(() => {
    transformRef.current = transform;
  }, [transform]);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        // Zoom
        const scaleBy = 1.05;
        const newScale = e.deltaY < 0 ? transformRef.current.scale * scaleBy : transformRef.current.scale / scaleBy;
        const clampedScale = Math.min(Math.max(newScale, 0.1), 3);
        
        const rect = outer.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const innerX = (mouseX - transformRef.current.x) / transformRef.current.scale;
        const innerY = (mouseY - transformRef.current.y) / transformRef.current.scale;
        
        const newX = mouseX - innerX * clampedScale;
        const newY = mouseY - innerY * clampedScale;
        
        setTransform({ x: newX, y: newY, scale: clampedScale });
      } else {
        // Pan
        setTransform(prev => ({
          ...prev,
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY
        }));
      }
    };

    outer.addEventListener('wheel', handleWheel, { passive: false });
    return () => outer.removeEventListener('wheel', handleWheel);
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('nodeType') as NodeType;
    if (!type || !containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - containerRect.left) / transformRef.current.scale;
    const y = (e.clientY - containerRect.top) / transformRef.current.scale;

    const newNode: NodeData = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      x,
      y,
      data: type === 'switch' ? { cases: ['Case 1'] } : {}
    };
    onNodesChange(prev => [...prev, newNode]);
    setTimeout(() => {
      onLayoutTrigger?.();
    }, 0);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleNodeMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const node = nodes.find(n => n.id === id);
    if (!node) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startNodeX = node.x;
    const startNodeY = node.y;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startX) / transformRef.current.scale;
      const dy = (moveEvent.clientY - startY) / transformRef.current.scale;
      onNodesChange(prev => prev.map(n => n.id === id ? { ...n, x: startNodeX + dx, y: startNodeY + dy } : n));
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      onLayoutTrigger?.();
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleOutputMouseDown = (e: React.MouseEvent, nodeId: string, handleId: string) => {
    e.stopPropagation();
    setConnectingFrom({ nodeId, handleId });
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos([(e.clientX - rect.left) / transformRef.current.scale, (e.clientY - rect.top) / transformRef.current.scale]);
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.target === outerRef.current || (e.target as HTMLElement).id === 'canvas-inner') {
      setIsPanning(true);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setTransform(prev => ({
        ...prev,
        x: prev.x + e.movementX,
        y: prev.y + e.movementY
      }));
    } else if (connectingFrom && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos([(e.clientX - rect.left) / transformRef.current.scale, (e.clientY - rect.top) / transformRef.current.scale]);
    }
  };

  const handleCanvasMouseUp = () => {
    setIsPanning(false);
    setConnectingFrom(null);
  };

  const handleInputMouseUp = (e: React.MouseEvent, nodeId: string, handleId: string) => {
    e.stopPropagation();
    if (connectingFrom && connectingFrom.nodeId !== nodeId) {
      // Check if connection already exists
      const exists = connections.some(c => 
        c.fromNode === connectingFrom.nodeId && 
        c.fromHandle === connectingFrom.handleId &&
        c.toNode === nodeId &&
        c.toHandle === handleId
      );
      if (!exists) {
        onConnectionsChange(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          fromNode: connectingFrom.nodeId,
          fromHandle: connectingFrom.handleId,
          toNode: nodeId,
          toHandle: handleId
        }]);
      }
    }
    setConnectingFrom(null);
  };

  const handleZoomIn = () => {
    setTransform(prev => ({ ...prev, scale: Math.min(prev.scale * 1.2, 3) }));
  };

  const handleZoomOut = () => {
    setTransform(prev => ({ ...prev, scale: Math.max(prev.scale / 1.2, 0.1) }));
  };

  const handleZoomReset = () => {
    setTransform(prev => ({ ...prev, scale: 1 }));
  };

  return (
    <div 
      ref={outerRef}
      className={`flex-1 relative bg-gray-50/50 overflow-hidden ${isPanning ? 'cursor-grabbing' : 'cursor-default'}`}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={handleCanvasMouseMove}
      onMouseUp={handleCanvasMouseUp}
      onMouseLeave={handleCanvasMouseUp}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      style={{
        backgroundImage: `
          linear-gradient(to right, ${canvasConfig.gridColor} 1px, transparent 1px),
          linear-gradient(to bottom, ${canvasConfig.gridColor} 1px, transparent 1px)
        `,
        backgroundSize: `${20 * transform.scale}px ${20 * transform.scale}px`,
        backgroundPosition: `${transform.x}px ${transform.y}px`
      }}
    >
      {/* Toolbar */}
      <div className="absolute bottom-6 right-6 flex items-center gap-2 bg-white p-2 rounded-lg shadow-md border border-gray-200 z-50">
        <button 
          onClick={handleZoomOut}
          className="p-1.5 hover:bg-gray-100 rounded text-gray-600 transition-colors"
          title="Zoom Out"
        >
          <ZoomOut size={18} />
        </button>
        <button 
          onClick={handleZoomReset}
          className="px-2 py-1.5 hover:bg-gray-100 rounded text-gray-600 text-sm font-medium transition-colors min-w-[60px]"
          title="Reset Zoom"
        >
          {Math.round(transform.scale * 100)}%
        </button>
        <button 
          onClick={handleZoomIn}
          className="p-1.5 hover:bg-gray-100 rounded text-gray-600 transition-colors"
          title="Zoom In"
        >
          <ZoomIn size={18} />
        </button>
      </div>

      <style>
        {`
          .is-connecting .link-line-interaction {
            pointer-events: none !important;
          }
          .is-connecting .link-line-interaction * {
            pointer-events: none !important;
          }
        `}
      </style>

      <div 
        ref={containerRef}
        id="canvas-inner"
        className={connectingFrom ? 'is-connecting' : ''}
        style={{
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          transformOrigin: '0 0',
          width: '100%',
          height: '100%',
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      >
        {/* Nodes */}
        {nodes.map(node => (
          <NodeComponent
            key={node.id}
            node={node}
            layout={canvasConfig.layout}
            onMouseDown={handleNodeMouseDown}
            onDelete={onDeleteNode}
            onUpdateCase={onUpdateCase}
            onRemoveCase={onRemoveCase}
            onAddCase={onAddCase}
            onInputMouseUp={handleInputMouseUp}
            onOutputMouseDown={handleOutputMouseDown}
          />
        ))}

        {/* Connections */}
        {containerRef.current && connections.map(conn => (
          <ConnectionLine 
            key={conn.id} 
            conn={conn}
            container={containerRef.current!} 
            nodes={nodes}
            onDelete={onDeleteConnection}
            lineStyle={lineStyle}
            layout={canvasConfig.layout}
          />
        ))}

        {/* Temporary Connection Line */}
        {connectingFrom && containerRef.current && (
          <TempConnectionLine 
            fromNode={connectingFrom.nodeId}
            fromHandle={connectingFrom.handleId}
            mousePos={mousePos} 
            container={containerRef.current} 
            nodes={nodes}
            lineStyle={lineStyle}
            layout={canvasConfig.layout}
          />
        )}
      </div>
    </div>
  );
};
